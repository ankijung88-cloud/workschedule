import { DEFAULT_SETTINGS, INITIAL_DECEMBER_2026 } from '../data/initialSchedule';
import type { AppSettings, MonthSchedule } from '../types/schedule';

const SCHEDULES_STORAGE_KEY = 'cpk_workschedule_months_v1';
const SETTINGS_STORAGE_KEY = 'cpk_workschedule_settings_v1';

export function loadSchedules(): Record<string, MonthSchedule> {
  try {
    const raw = localStorage.getItem(SCHEDULES_STORAGE_KEY);
    if (!raw) {
      const initial = { [INITIAL_DECEMBER_2026.monthKey]: INITIAL_DECEMBER_2026 };
      localStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Record<string, MonthSchedule>;
    if (!parsed || Object.keys(parsed).length === 0) {
      return { [INITIAL_DECEMBER_2026.monthKey]: INITIAL_DECEMBER_2026 };
    }
    return parsed;
  } catch {
    return { [INITIAL_DECEMBER_2026.monthKey]: INITIAL_DECEMBER_2026 };
  }
}

export function saveSchedules(schedules: Record<string, MonthSchedule>): void {
  localStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(schedules));
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const shifts =
      parsed.shifts && parsed.shifts.length > 0
        ? parsed.shifts.map((s) =>
            s.code === '주' && s.category === 'day'
              ? {
                  ...s,
                  label: '주휴',
                  time: '주휴',
                  category: 'off' as const,
                  colorBg: '#f1f5f9',
                  colorText: '#475569',
                  colorBorder: '#cbd5e1',
                }
              : s
          )
        : DEFAULT_SETTINGS.shifts;
    return {
      pinnedEmployeeName: parsed.pinnedEmployeeName ?? DEFAULT_SETTINGS.pinnedEmployeeName,
      geminiApiKey:
        parsed.geminiApiKey || import.meta.env.VITE_GEMINI_API_KEY || '',
      shifts,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}
