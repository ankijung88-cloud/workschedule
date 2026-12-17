export interface ShiftDefinition {
  code: string;
  label: string;
  time?: string;
  category: 'morning' | 'afternoon' | 'day' | 'off' | 'other';
  colorBg: string;
  colorText: string;
  colorBorder: string;
}

export interface EmployeeSchedule {
  id: string;
  name: string;
  /** Map from day number (1..31) to shift code */
  days: Record<number, string>;
}

export interface MonthSchedule {
  /** Format: YYYY-MM, e.g. "2026-12" */
  monthKey: string;
  title: string;
  year: number;
  month: number;
  daysInMonth: number;
  employees: EmployeeSchedule[];
  updatedAt: string;
}

export interface AppSettings {
  pinnedEmployeeName: string;
  geminiApiKey: string;
  shifts: ShiftDefinition[];
}
