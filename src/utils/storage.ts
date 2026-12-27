import { DEFAULT_SETTINGS, INITIAL_SCHEDULES } from '../data/initialSchedule';
import type { AppSettings, MonthSchedule } from '../types/schedule';

const SCHEDULES_STORAGE_KEY = 'cpk_workschedule_months_v1';
const SETTINGS_STORAGE_KEY = 'cpk_workschedule_settings_v1';

export function loadSchedules(): Record<string, MonthSchedule> {
  try {
    const raw = localStorage.getItem(SCHEDULES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        SCHEDULES_STORAGE_KEY,
        JSON.stringify(INITIAL_SCHEDULES)
      );
      return { ...INITIAL_SCHEDULES };
    }
    const parsed = JSON.parse(raw) as Record<string, MonthSchedule>;
    if (!parsed || Object.keys(parsed).length === 0) {
      return { ...INITIAL_SCHEDULES };
    }
    // Add newly bundled months (e.g. 2027-01) if not yet present on this device
    let merged = parsed;
    let changed = false;
    for (const [key, val] of Object.entries(INITIAL_SCHEDULES)) {
      if (!merged[key]) {
        merged = { ...merged, [key]: val };
        changed = true;
      }
    }
    // Fix 안기정 2026-12-26..31 alignment if still using old shifted values
    const dec2026 = merged['2026-12'];
    if (dec2026) {
      const anEmp = dec2026.employees.find((e) => e.name === '안기정');
      if (
        anEmp &&
        (anEmp.days[26] === '주' || anEmp.days[29] === 'P1' || !anEmp.days[31])
      ) {
        merged = {
          ...merged,
          '2026-12': {
            ...dec2026,
            employees: dec2026.employees.map((e) =>
              e.name === '안기정'
                ? {
                    ...e,
                    days: {
                      ...e.days,
                      26: '휴',
                      27: '주',
                      28: 'A8',
                      29: 'A8',
                      30: 'P1',
                      31: 'P1',
                    },
                  }
                : e
            ),
          },
        };
        changed = true;
      }
    }
    if (changed) {
      localStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return { ...INITIAL_SCHEDULES };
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
      shifts,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}
