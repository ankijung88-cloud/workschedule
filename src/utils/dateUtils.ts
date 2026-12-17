const KOREAN_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function getKoreanWeekday(year: number, month: number, day: number): string {
  const date = new Date(year, month - 1, day);
  return KOREAN_WEEKDAYS[date.getDay()];
}

export function getDayType(year: number, month: number, day: number): 'sun' | 'sat' | 'weekday' {
  const dow = new Date(year, month - 1, day).getDay();
  if (dow === 0) return 'sun';
  if (dow === 6) return 'sat';
  return 'weekday';
}

export function formatMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function getTodayInKorea(): { year: number; month: number; day: number } {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}
