import type { MonthSchedule } from '../types/schedule';
import { formatMonthKey, getDaysInMonth } from './dateUtils';

type CompactSchedulePayload = [
  1, // version
  string, // title
  number, // year
  number, // month
  Array<[string, string[]]>, // [name, days 1..daysInMonth]
];

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encodeScheduleToToken(
  schedule: MonthSchedule
): Promise<string> {
  const compact: CompactSchedulePayload = [
    1,
    schedule.title,
    schedule.year,
    schedule.month,
    schedule.employees.map((emp) => {
      const arr: string[] = [];
      for (let d = 1; d <= schedule.daysInMonth; d++) {
        arr.push(emp.days[d] || '');
      }
      return [emp.name, arr];
    }),
  ];

  const jsonBytes = new TextEncoder().encode(JSON.stringify(compact));

  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      await writer.write(jsonBytes);
      await writer.close();
      const compressedBuffer = await new Response(cs.readable).arrayBuffer();
      return `z_${toBase64Url(new Uint8Array(compressedBuffer))}`;
    } catch {
      // Fallback to uncompressed base64url
    }
  }

  return `j_${toBase64Url(jsonBytes)}`;
}

export async function decodeScheduleFromInput(
  input: string
): Promise<MonthSchedule> {
  let token = input.trim();
  const hashIdx = token.indexOf('#share=');
  if (hashIdx >= 0) {
    token = token.slice(hashIdx + '#share='.length);
  } else if (token.startsWith('share=')) {
    token = token.slice('share='.length);
  }

  // Strip any trailing query or whitespace
  token = token.split(/[&\s]/)[0];
  if (!token) {
    throw new Error('공유 데이터가 비어 있습니다.');
  }

  let jsonStr = '';
  if (token.startsWith('z_')) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('이 브라우저에서는 압축된 공유 링크를 열 수 없습니다.');
    }
    const compressedBytes = fromBase64Url(token.slice(2));
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    await writer.write(compressedBytes as unknown as BufferSource);
    await writer.close();
    const decompressedBuffer = await new Response(ds.readable).arrayBuffer();
    jsonStr = new TextDecoder().decode(decompressedBuffer);
  } else if (token.startsWith('j_')) {
    const rawBytes = fromBase64Url(token.slice(2));
    jsonStr = new TextDecoder().decode(rawBytes);
  } else {
    throw new Error('올바른 스케줄 공유 링크가 아닙니다.');
  }

  const parsed = JSON.parse(jsonStr) as CompactSchedulePayload;
  if (
    !Array.isArray(parsed) ||
    parsed[0] !== 1 ||
    typeof parsed[2] !== 'number' ||
    typeof parsed[3] !== 'number' ||
    !Array.isArray(parsed[4])
  ) {
    throw new Error('공유된 스케줄 형식이 올바르지 않습니다.');
  }

  const [, title, year, month, employees] = parsed;
  const daysInMonth = getDaysInMonth(year, month);
  const monthKey = formatMonthKey(year, month);

  return {
    monthKey,
    title: title || `CPK ${year}년 ${String(month).padStart(2, '0')}월 장치장 스케줄`,
    year,
    month,
    daysInMonth,
    updatedAt: new Date().toISOString(),
    employees: employees.map(([name, daysArr], idx) => {
      const daysMap: Record<number, string> = {};
      for (let d = 1; d <= daysInMonth; d++) {
        const code = daysArr?.[d - 1]?.trim() || '';
        if (code) {
          daysMap[d] = code;
        }
      }
      return {
        id: `emp-shared-${Date.now()}-${idx}`,
        name: name.trim(),
        days: daysMap,
      };
    }),
  };
}

export async function buildShareUrl(schedule: MonthSchedule): Promise<string> {
  const token = await encodeScheduleToToken(schedule);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#share=${token}`;
}
