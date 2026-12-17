import type { MonthSchedule } from '../types/schedule';
import { formatMonthKey, getDaysInMonth } from './dateUtils';

export interface ParsedScheduleResult {
  schedule: MonthSchedule;
  legend?: Array<{ code: string; time: string }>;
}

const EXTRACTION_PROMPT = `이 이미지는 월별 근무 스케줄표 사진입니다. 표의 모든 내용을 정확하게 JSON으로 추출해주세요.

규칙:
1. 제목에서 연도(year)와 월(month)을 추출하세요.
2. 오른쪽 위 범례(예: A4 4:00, A6 6:00, A8 8:00, P0 12:00, P1 13:00, P3 15:00, P4 16:00 등)가 있으면 legend 배열에 넣으세요.
3. 각 직원 행(row)마다 이름(name)과 1일부터 말일까지의 근무 코드(days) 배열을 추출하세요.
   - 빈 칸은 ""(빈 문자열)로 넣으세요.
   - 코드 예시: A4, A6, A8, P0, P1, P3, P4, 주, 휴, 년, 공
   - 열(날짜) 순서가 밀리지 않도록 각 날짜 칸을 정확히 세어서 배열 길이를 해당 월의 일수(28~31)에 맞추세요.

반드시 아래 JSON 형식으로만 응답하세요:
{
  "title": "CPK 2027년 1월 장치장 스케줄",
  "year": 2027,
  "month": 1,
  "legend": [
    { "code": "A8", "time": "8:00" }
  ],
  "employees": [
    {
      "name": "홍길동",
      "days": ["A8", "A8", "주", "휴", ...]
    }
  ]
}`;

export async function parseScheduleImageWithGemini(
  file: File,
  apiKey: string
): Promise<ParsedScheduleResult> {
  if (!apiKey.trim()) {
    throw new Error('설정 탭에서 Gemini API 키를 먼저 입력해주세요.');
  }

  const base64Data = await fileToBase64(file);
  const mimeType = file.type || 'image/jpeg';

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
        temperature: 0.1,
        responseMimeType: 'application/json',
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

  const cleaned = textContent
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as {
    title?: string;
    year?: number;
    month?: number;
    legend?: Array<{ code: string; time: string }>;
    employees?: Array<{ name: string; days: string[] }>;
  };

  if (!parsed.year || !parsed.month || !Array.isArray(parsed.employees)) {
    throw new Error('인식된 데이터 형식이 올바르지 않습니다.');
  }

  const daysInMonth = getDaysInMonth(parsed.year, parsed.month);
  const monthKey = formatMonthKey(parsed.year, parsed.month);

  const schedule: MonthSchedule = {
    monthKey,
    title: parsed.title || `${parsed.year}년 ${parsed.month}월 근무 스케줄`,
    year: parsed.year,
    month: parsed.month,
    daysInMonth,
    updatedAt: new Date().toISOString(),
    employees: parsed.employees.map((emp, index) => {
      const daysMap: Record<number, string> = {};
      for (let d = 1; d <= daysInMonth; d++) {
        const val = emp.days?.[d - 1]?.trim() ?? '';
        if (val) {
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
    legend: parsed.legend,
  };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('이미지 파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });
}
