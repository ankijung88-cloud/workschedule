import type { MonthSchedule, ShiftDefinition } from '../types/schedule';
import { formatMonthKey, getDaysInMonth } from './dateUtils';

export interface ParsedLegendItem {
  code: string;
  time: string;
}

export interface ParsedScheduleResult {
  schedule: MonthSchedule;
  legend: ParsedLegendItem[];
}

const EXTRACTION_PROMPT = `당신은 근무 스케줄표 이미지 OCR 전문가입니다.
이 이미지는 월별 근무 스케줄표입니다. 표의 모든 내용을 한 칸도 빠짐없이 정확하게 추출하세요.

[매우 중요한 추출 규칙]
1. 제목(title)에서 연도(year)와 월(month)을 정확히 읽으세요.
2. 오른쪽 위 등에 근무시간 범례 표(예: A4 4:00, A6 6:00, A8 8:00, P0 12:00, P1 13:00, P3 15:00, P4 16:00 등)가 있으면 legend 배열에 모두 추출하세요.
3. 날짜 헤더 행(1, 2, 3 ... 말일 및 요일 월/화/수/목/금/토/일)을 먼저 확인하여 총 일수를 파악하세요.
4. 각 인원 행(row)마다 이름(name)과 1일부터 말일까지의 근무 코드(days)를 순서대로 추출하세요.
   - **절대 밀림 금지**: 중간에 빈 칸이 있으면 건너뛰지 말고 반드시 "" (빈 문자열)로 채워서 날짜 열(column)이 밀리지 않게 하세요.
   - 토요일/일요일 음영 열을 기준으로 열 위치가 맞는지 교차 확인하세요.
   - 자주 나오는 코드: A4, A6, A8, P0, P1, P3, P4, 주, 휴, 년, 공 (이미지 실제 글자 그대로 추출).
   - 각 직원의 days 배열 길이는 반드시 해당 월의 총 일수(28~31)와 같아야 합니다.`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    year: { type: 'INTEGER' },
    month: { type: 'INTEGER' },
    legend: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          code: { type: 'STRING' },
          time: { type: 'STRING' },
        },
        required: ['code', 'time'],
      },
    },
    employees: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          days: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
        },
        required: ['name', 'days'],
      },
    },
  },
  required: ['title', 'year', 'month', 'employees'],
};

export async function parseScheduleImageWithGemini(
  file: File,
  apiKey: string
): Promise<ParsedScheduleResult> {
  if (!apiKey.trim()) {
    throw new Error('설정 탭에서 Gemini API 키를 먼저 입력해주세요.');
  }

  const { base64Data, mimeType } = await prepareImageBase64(file);

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: EXTRACTION_PROMPT },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI 인식 요청 실패 (${response.status}): ${errText.slice(0, 200)}`);
  }

  const json = await response.json();
  const textContent: string | undefined =
    json?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!textContent) {
    throw new Error('AI 응답에서 스케줄 데이터를 찾을 수 없습니다.');
  }

  const parsed = JSON.parse(textContent) as {
    title?: string;
    year?: number;
    month?: number;
    legend?: ParsedLegendItem[];
    employees?: Array<{ name: string; days: string[] }>;
  };

  if (!parsed.year || !parsed.month || !Array.isArray(parsed.employees)) {
    throw new Error('인식된 데이터 형식이 올바르지 않습니다.');
  }

  const daysInMonth = getDaysInMonth(parsed.year, parsed.month);
  const monthKey = formatMonthKey(parsed.year, parsed.month);

  const schedule: MonthSchedule = {
    monthKey,
    title: parsed.title?.trim() || `${parsed.year}년 ${parsed.month}월 근무 스케줄`,
    year: parsed.year,
    month: parsed.month,
    daysInMonth,
    updatedAt: new Date().toISOString(),
    employees: parsed.employees
      .filter((emp) => emp.name && emp.name.trim())
      .map((emp, index) => {
        const daysMap: Record<number, string> = {};
        for (let d = 1; d <= daysInMonth; d++) {
          const val = emp.days?.[d - 1]?.trim() ?? '';
          if (val && val !== '-') {
            daysMap[d] = val;
          }
        }
        return {
          id: `emp-${Date.now()}-${index}`,
          name: emp.name.trim(),
          days: daysMap,
        };
      }),
  };

  return {
    schedule,
    legend: Array.isArray(parsed.legend) ? parsed.legend : [],
  };
}

export function mergeLegendIntoShifts(
  existing: ShiftDefinition[],
  legend: ParsedLegendItem[]
): ShiftDefinition[] {
  if (!legend || legend.length === 0) return existing;
  const next = [...existing];
  for (const item of legend) {
    const code = item.code?.trim();
    const time = item.time?.trim();
    if (!code) continue;
    const idx = next.findIndex((s) => s.code === code);
    if (idx >= 0) {
      if (time) {
        next[idx] = {
          ...next[idx],
          time,
          label: `${code} (${time})`,
        };
      }
    } else {
      const isMorning = code.startsWith('A');
      const isAfternoon = code.startsWith('P');
      next.push({
        code,
        label: time ? `${code} (${time})` : code,
        time: time || undefined,
        category: isMorning ? 'morning' : isAfternoon ? 'afternoon' : 'other',
        colorBg: isMorning ? '#e0f2fe' : isAfternoon ? '#ffedd5' : '#f3e8ff',
        colorText: isMorning ? '#0369a1' : isAfternoon ? '#c2410c' : '#7e22ce',
        colorBorder: isMorning ? '#bae6fd' : isAfternoon ? '#fed7aa' : '#e9d5ff',
      });
    }
  }
  return next;
}

async function prepareImageBase64(
  file: File
): Promise<{ base64Data: string; mimeType: string }> {
  // Keep crisp detail up to 2048px while keeping mobile camera photos fast to upload
  const MAX_DIM = 2048;
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const scale = Math.min(1, MAX_DIM / Math.max(width, height));
    const targetW = Math.round(width * scale);
    const targetH = Math.round(height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(bitmap, 0, 0, targetW, targetH);
      bitmap.close();
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const commaIdx = dataUrl.indexOf(',');
      return {
        base64Data: dataUrl.slice(commaIdx + 1),
        mimeType: 'image/jpeg',
      };
    }
    bitmap.close();
  } catch {
    // Fallback to raw file if createImageBitmap fails
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const commaIdx = result.indexOf(',');
      resolve({
        base64Data: commaIdx >= 0 ? result.slice(commaIdx + 1) : result,
        mimeType: file.type || 'image/jpeg',
      });
    };
    reader.onerror = () => reject(new Error('이미지 파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });
}
