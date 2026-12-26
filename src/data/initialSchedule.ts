import type { AppSettings, MonthSchedule, ShiftDefinition } from '../types/schedule';

export const DEFAULT_SHIFTS: ShiftDefinition[] = [
  {
    code: 'A4',
    label: 'A4 (04:00)',
    time: '04:00',
    category: 'morning',
    colorBg: '#e0f2fe',
    colorText: '#0369a1',
    colorBorder: '#bae6fd',
  },
  {
    code: 'A6',
    label: 'A6 (06:00)',
    time: '06:00',
    category: 'morning',
    colorBg: '#dbeafe',
    colorText: '#1d4ed8',
    colorBorder: '#bfdbfe',
  },
  {
    code: 'A8',
    label: 'A8 (08:00)',
    time: '08:00',
    category: 'morning',
    colorBg: '#eff6ff',
    colorText: '#2563eb',
    colorBorder: '#dbeafe',
  },
  {
    code: 'P0',
    label: 'P0 (12:00)',
    time: '12:00',
    category: 'afternoon',
    colorBg: '#fef3c7',
    colorText: '#b45309',
    colorBorder: '#fde68a',
  },
  {
    code: 'P1',
    label: 'P1 (13:00)',
    time: '13:00',
    category: 'afternoon',
    colorBg: '#ffedd5',
    colorText: '#c2410c',
    colorBorder: '#fed7aa',
  },
  {
    code: 'P3',
    label: 'P3 (15:00)',
    time: '15:00',
    category: 'afternoon',
    colorBg: '#fce7f3',
    colorText: '#be185d',
    colorBorder: '#fbcfe8',
  },
  {
    code: 'P4',
    label: 'P4 (16:00)',
    time: '16:00',
    category: 'afternoon',
    colorBg: '#fae8ff',
    colorText: '#a21caf',
    colorBorder: '#f5d0fe',
  },
  {
    code: '주',
    label: '주휴',
    time: '주휴',
    category: 'off',
    colorBg: '#f1f5f9',
    colorText: '#475569',
    colorBorder: '#cbd5e1',
  },
  {
    code: '휴',
    label: '휴무',
    time: '휴무',
    category: 'off',
    colorBg: '#f1f5f9',
    colorText: '#475569',
    colorBorder: '#e2e8f0',
  },
  {
    code: '년',
    label: '연차',
    time: '연차',
    category: 'off',
    colorBg: '#fef9c3',
    colorText: '#a16207',
    colorBorder: '#fef08a',
  },
  {
    code: '공',
    label: '공휴',
    time: '공휴',
    category: 'off',
    colorBg: '#fee2e2',
    colorText: '#b91c1c',
    colorBorder: '#fecaca',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  pinnedEmployeeName: '',
  geminiApiKey: '',
  shifts: DEFAULT_SHIFTS,
};

function rowToDays(codes: string[]): Record<number, string> {
  const days: Record<number, string> = {};
  codes.forEach((code, idx) => {
    if (code && code.trim()) {
      days[idx + 1] = code.trim();
    }
  });
  return days;
}

export const INITIAL_DECEMBER_2026: MonthSchedule = {
  monthKey: '2026-12',
  title: 'CPK 2026년 12월 장치장 스케줄',
  year: 2026,
  month: 12,
  daysInMonth: 31,
  updatedAt: '2026-12-17T00:00:00.000Z',
  employees: [
    {
      id: 'emp-1',
      name: '허진행',
      days: rowToDays([
        'A8', 'A8', '주', 'A8', 'A8',
        'A8', '휴', 'A8', 'A8', 'P3',
        '주', 'A8', 'A8', 'P3', '휴',
        'A8', 'A8', 'P1', '주', '공',
        'A8', 'P3', '휴', 'A8', 'A8',
        'A8', '주', 'P3', 'P3', '휴', 'A8',
      ]),
    },
    {
      id: 'emp-2',
      name: '김병욱',
      days: rowToDays([
        'P3', 'P3', '휴', 'A8', 'A8',
        '주', '공', 'A8', 'A8', 'A8',
        'P3', '휴', '주', 'P1', 'P1',
        '휴', 'A8', 'A8', '주', 'A8',
        'A8', 'A8', '휴', 'A8', 'A8',
        '년', '주', 'A8', 'A8', '휴', 'A8',
      ]),
    },
    {
      id: 'emp-3',
      name: '이원삼',
      days: rowToDays([
        'A8', '휴', 'A8', 'A8', '년',
        '주', 'A8', 'A8', 'P3', '휴',
        'A8', 'P3', '주', '공', '휴',
        'A8', 'A8', 'A8', '주', 'A8',
        'P3', '휴', 'A8', 'A8', 'A8',
        'P3', '주', '년', 'P3', 'P3', '휴',
      ]),
    },
    {
      id: 'emp-4',
      name: '이정선',
      days: rowToDays([
        '휴', 'A8', 'A8', '주', 'A8',
        'A4', 'P3', '휴', 'A8', 'A8',
        '년', '년', '주', 'A8', 'A8',
        '공', '휴', 'A8', 'A8', '주',
        '년', 'A8', 'A8', '휴', '주',
        'A8', 'A8', '휴', '년', 'A8', 'A8',
      ]),
    },
    {
      id: 'emp-5',
      name: '김진석',
      days: rowToDays([
        'A8', 'A8', 'P3', '주', 'A8',
        'A8', 'A8', '휴', 'A8', 'A8',
        'A8', '주', 'A8', 'A8', 'A8',
        'A8', '휴', 'P3', 'P3', '주',
        '휴', '공', 'P3', 'P3', 'P3',
        '주', '년', '년', 'A8', 'A8', '휴',
      ]),
    },
    {
      id: 'emp-6',
      name: '최상철',
      days: rowToDays([
        'P3', '휴', 'A8', 'A8', '년',
        '주', '휴', '공', '주', 'A8',
        'A8', 'A8', 'A4', '휴', 'A8',
        'A8', 'P3', '주', 'A8', 'A8',
        'P3', '휴', 'A8', 'A8', 'A8',
        '주', 'A8', 'P1', 'P1', '휴', 'A8',
      ]),
    },
    {
      id: 'emp-7',
      name: '이계희',
      days: rowToDays([
        'A8', 'A8', 'A8', '년', '년',
        '주', 'P3', 'P3', '공', '휴',
        '주', 'A8', 'A8', 'P3', '년',
        '년', 'A8', 'A8', '휴', '주',
        'A8', 'A8', '휴', '주', 'A8',
        'A8', 'A4', '휴', 'A8', 'A8', 'P3',
      ]),
    },
    {
      id: 'emp-8',
      name: '심기섭',
      days: rowToDays([
        'P1', '휴', '년', 'P3', 'P3',
        '주', 'A8', 'A8', '휴', 'A8',
        'A8', '년', '주', 'A8', 'P3',
        'P3', '휴', 'A8', 'A8', '주',
        '휴', 'P1', 'A8', 'A8', '공',
        '주', '년', 'A8', 'A8', 'A8', '휴',
      ]),
    },
    {
      id: 'emp-9',
      name: '송하명',
      days: rowToDays([
        '휴', 'A8', 'A8', 'A8', '주',
        'A8', 'P1', 'P1', 'A8', '휴',
        'A8', 'A8', '주', '휴', 'A8',
        'A8', 'A8', '주', 'A8', 'A4',
        '휴', 'A8', 'A8', '공', '주',
        'A8', 'A8', 'P3', '휴', 'A8', 'A8',
      ]),
    },
    {
      id: 'emp-10',
      name: '안기정',
      days: rowToDays([
        'A8', 'A8', 'A8', 'A8', '휴',
        '주', 'A8', 'A8', 'A8', 'A8',
        'P1', '휴', '주', 'A8', 'A8',
        'P1', 'P1', 'P1', '휴', '주',
        'A8', 'A8', 'P1', 'P1', '공',
        '주', 'A8', 'A8', 'P1', 'P1', '',
      ]),
    },
  ],
};

export const INITIAL_JANUARY_2027: MonthSchedule = {
  monthKey: '2027-01',
  title: 'CPK 2027년 01월 장치장 스케줄',
  year: 2027,
  month: 1,
  daysInMonth: 31,
  updatedAt: '2026-12-26T00:00:00.000Z',
  employees: [
    {
      id: 'emp-202701-1',
      name: '허진행',
      days: rowToDays([
        'A8', '공', '주', 'P3', 'P3',
        '휴', 'A8', 'A8', 'P3', '주',
        '휴', 'A8', 'A8', '주', 'A8',
        'A8', 'A8', '휴', 'A8', 'A8',
        'A8', '주', 'A8', 'A8', 'P3',
        '휴', 'A8', 'A8', 'A8', 'P3', '주',
      ]),
    },
    {
      id: 'emp-202701-2',
      name: '김병욱',
      days: rowToDays([
        'A8', 'P3', '주', 'A8', 'A8',
        'A8', '휴', '주', 'A8', 'A8',
        'A8', '휴', 'A8', 'A8', 'P3',
        '공', '주', 'A8', 'P1', '휴',
        'A8', 'A8', 'A8', '주', '년',
        'P1', 'P3', '휴', 'A8', 'A8', '주',
      ]),
    },
    {
      id: 'emp-202701-3',
      name: '이원삼',
      days: rowToDays([
        '주', 'A8', 'A8', '휴', 'A8',
        'A8', 'P3', 'P3', '주', '공',
        'A8', 'A8', 'A8', '휴', 'A8',
        'P3', '주', 'P3', 'P3', '휴',
        '주', 'A8', 'A8', 'A4', '휴',
        'A8', 'A8', 'A8', 'P3', '주', 'A8',
      ]),
    },
    {
      id: 'emp-202701-4',
      name: '이정선',
      days: rowToDays([
        'P3', '공', '주', 'A8', 'P1',
        'P3', '휴', 'A8', 'A8', '주',
        'P3', 'P3', '휴', 'A8', 'A8',
        'A8', '주', 'A8', 'A8', 'P1',
        '휴', 'A8', 'P3', '주', 'A8',
        'A8', '휴', 'A8', 'A8', 'A8', '주',
      ]),
    },
    {
      id: 'emp-202701-5',
      name: '김진석',
      days: rowToDays([
        'A8', 'A8', '주', '휴', 'A8',
        'A8', 'A8', 'P1', '주', 'A8',
        'P1', 'P1', '휴', 'A8', 'A8',
        'A8', '주', '휴', 'A8', 'A8',
        'A8', 'P3', '공', '주', 'A8',
        'P3', '휴', '주', 'A8', 'A8', 'A4',
      ]),
    },
    {
      id: 'emp-202701-6',
      name: '최상철',
      days: rowToDays([
        'A8', '주', 'A8', 'P1', '휴',
        '주', 'A8', 'A8', 'A8', 'A4',
        '휴', 'A8', 'A8', 'P3', '주',
        '공', 'A8', 'P3', '휴', 'A8',
        'A8', 'A8', '주', 'A8', 'P1',
        '휴', 'A8', 'A8', '주', '년', 'A8',
      ]),
    },
    {
      id: 'emp-202701-7',
      name: '이계희',
      days: rowToDays([
        '주', 'A8', 'A8', 'A8', '휴',
        'A8', 'A8', 'A8', '주', '공',
        'P3', 'P1', 'P3', '휴', '주',
        'A8', 'A4', '휴', 'A8', 'A8',
        'P3', '주', 'A8', 'A8', '휴',
        'A8', 'A8', 'P1', '주', 'A8', 'A8',
      ]),
    },
    {
      id: 'emp-202701-8',
      name: '심기섭',
      days: rowToDays([
        '주', 'A8', 'A4', '휴', 'A8',
        'A8', 'P1', '주', 'A8', 'A8',
        'A8', '휴', '공', 'A8', 'A8',
        'A8', '주', 'P1', 'P1', 'P3',
        '휴', 'A8', 'A8', '주', 'A8',
        'A8', 'A8', 'P3', 'P1', '휴', '주',
      ]),
    },
    {
      id: 'emp-202701-9',
      name: '안기정',
      days: rowToDays([
        'A8', '휴', '주', 'P3', 'P1',
        '휴', 'A8', 'A8', 'A8', '주',
        '공', 'A8', 'A8', 'A8', '주',
        '휴', 'A8', 'A8', '휴', 'A8',
        'A8', 'P1', '주', 'A8', 'P1',
        'P1', '휴', 'A8', 'A8', 'A8', '주',
      ]),
    },
    {
      id: 'emp-202701-10',
      name: '강민기',
      days: rowToDays([
        '공', '휴', '주', 'A8', 'A8',
        'A8', 'A8', 'A8', '휴', '주',
        'A8', 'A8', 'A8', 'A8', 'A8',
        '휴', '주', 'A8', 'A8', 'A8',
        'A8', 'A8', '휴', '주', 'A8',
        'A8', 'A8', 'A8', 'A8', '휴', '주',
      ]),
    },
  ],
};

export const INITIAL_SCHEDULES: Record<string, MonthSchedule> = {
  [INITIAL_DECEMBER_2026.monthKey]: INITIAL_DECEMBER_2026,
  [INITIAL_JANUARY_2027.monthKey]: INITIAL_JANUARY_2027,
};
