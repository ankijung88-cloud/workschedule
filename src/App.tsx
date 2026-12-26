import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Table2,
  Camera,
  Settings,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { INITIAL_DECEMBER_2026, INITIAL_SCHEDULES } from './data/initialSchedule';
import type { AppSettings, MonthSchedule } from './types/schedule';
import { getTodayInKorea } from './utils/dateUtils';
import {
  loadSchedules,
  loadSettings,
  saveSchedules,
  saveSettings,
} from './utils/storage';
import {
  mergeLegendIntoShifts,
  type ParsedLegendItem,
} from './utils/imageParser';
import { DailyView } from './components/DailyView';
import { MonthlyTableView } from './components/MonthlyTableView';
import { ImageUploadView } from './components/ImageUploadView';
import { SettingsView } from './components/SettingsView';
import { ShiftEditModal } from './components/ShiftEditModal';

type TabKey = 'daily' | 'table' | 'upload' | 'settings';

export function App() {
  const [schedules, setSchedules] = useState<Record<string, MonthSchedule>>(() =>
    loadSchedules()
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  const today = getTodayInKorea();
  const todayMonthKey = `${today.year}-${String(today.month).padStart(2, '0')}`;

  const sortedMonthKeys = Object.keys(schedules).sort().reverse();
  const [activeMonthKey, setActiveMonthKey] = useState<string>(() =>
    schedules[todayMonthKey] ? todayMonthKey : sortedMonthKeys[0] || '2026-12'
  );

  const activeSchedule =
    schedules[activeMonthKey] ||
    schedules[sortedMonthKeys[0]] ||
    INITIAL_DECEMBER_2026;

  const [selectedDay, setSelectedDay] = useState<number>(() => {
    if (
      activeSchedule.year === today.year &&
      activeSchedule.month === today.month
    ) {
      return Math.min(today.day, activeSchedule.daysInMonth);
    }
    return 1;
  });

  const [activeTab, setActiveTab] = useState<TabKey>('daily');
  const [toastMsg, setToastMsg] = useState<string>('');

  const [editingCell, setEditingCell] = useState<{
    employeeId: string;
    employeeName: string;
    day: number;
    currentCode: string;
  } | null>(null);

  useEffect(() => {
    saveSchedules(schedules);
  }, [schedules]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  const handleSelectMonth = (monthKey: string) => {
    setActiveMonthKey(monthKey);
    const target = schedules[monthKey];
    if (target) {
      if (target.year === today.year && target.month === today.month) {
        setSelectedDay(Math.min(today.day, target.daysInMonth));
      } else {
        setSelectedDay(1);
      }
    }
  };

  const handleUpdateCell = (newCode: string) => {
    if (!editingCell) return;
    setSchedules((prev) => {
      const current = prev[activeSchedule.monthKey];
      if (!current) return prev;
      return {
        ...prev,
        [current.monthKey]: {
          ...current,
          updatedAt: new Date().toISOString(),
          employees: current.employees.map((emp) => {
            if (emp.id !== editingCell.employeeId) return emp;
            const nextDays = { ...emp.days };
            if (newCode) {
              nextDays[editingCell.day] = newCode;
            } else {
              delete nextDays[editingCell.day];
            }
            return { ...emp, days: nextDays };
          }),
        },
      };
    });
    showToast(`${editingCell.employeeName} · ${editingCell.day}일 수정됨`);
  };

  const handleAddEmployee = (name: string) => {
    setSchedules((prev) => {
      const current = prev[activeSchedule.monthKey];
      if (!current) return prev;
      return {
        ...prev,
        [current.monthKey]: {
          ...current,
          updatedAt: new Date().toISOString(),
          employees: [
            ...current.employees,
            {
              id: `emp-${Date.now()}`,
              name,
              days: {},
            },
          ],
        },
      };
    });
    showToast(`${name}님이 추가되었습니다.`);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    const target = activeSchedule.employees.find((e) => e.id === employeeId);
    if (!target) return;
    if (!window.confirm(`${target.name}님을 이 달 스케줄에서 삭제할까요?`)) {
      return;
    }
    setSchedules((prev) => {
      const current = prev[activeSchedule.monthKey];
      if (!current) return prev;
      return {
        ...prev,
        [current.monthKey]: {
          ...current,
          updatedAt: new Date().toISOString(),
          employees: current.employees.filter((e) => e.id !== employeeId),
        },
      };
    });
    showToast(`${target.name}님이 삭제되었습니다.`);
  };

  const handleRenameEmployee = (employeeId: string, newName: string) => {
    setSchedules((prev) => {
      const current = prev[activeSchedule.monthKey];
      if (!current) return prev;
      return {
        ...prev,
        [current.monthKey]: {
          ...current,
          updatedAt: new Date().toISOString(),
          employees: current.employees.map((e) =>
            e.id === employeeId ? { ...e, name: newName } : e
          ),
        },
      };
    });
    showToast(`이름이 '${newName}'(으)로 변경되었습니다.`);
  };

  const handleMoveEmployee = (employeeId: string, direction: 'up' | 'down') => {
    setSchedules((prev) => {
      const current = prev[activeSchedule.monthKey];
      if (!current) return prev;
      const idx = current.employees.findIndex((e) => e.id === employeeId);
      if (idx < 0) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= current.employees.length) return prev;
      const nextList = [...current.employees];
      const [moved] = nextList.splice(idx, 1);
      nextList.splice(targetIdx, 0, moved);
      return {
        ...prev,
        [current.monthKey]: {
          ...current,
          updatedAt: new Date().toISOString(),
          employees: nextList,
        },
      };
    });
  };

  const handleRenameMonth = (monthKey: string, newTitle: string) => {
    setSchedules((prev) => {
      const target = prev[monthKey];
      if (!target) return prev;
      return {
        ...prev,
        [monthKey]: {
          ...target,
          title: newTitle,
          updatedAt: new Date().toISOString(),
        },
      };
    });
    showToast('스케줄 제목이 변경되었습니다.');
  };

  const handleDeleteMonth = (monthKey: string) => {
    setSchedules((prev) => {
      const next = { ...prev };
      delete next[monthKey];
      const remainingKeys = Object.keys(next).sort().reverse();
      if (activeMonthKey === monthKey && remainingKeys[0]) {
        setActiveMonthKey(remainingKeys[0]);
      }
      return next;
    });
    showToast('선택한 월 스케줄이 삭제되었습니다.');
  };

  const handleApplyNewSchedule = (
    newSchedule: MonthSchedule,
    legend: ParsedLegendItem[],
    options?: { stayOnTab?: boolean }
  ) => {
    setSchedules((prev) => ({
      ...prev,
      [newSchedule.monthKey]: newSchedule,
    }));
    if (legend.length > 0) {
      setSettings((prev) => ({
        ...prev,
        shifts: mergeLegendIntoShifts(prev.shifts, legend),
      }));
    }
    setActiveMonthKey(newSchedule.monthKey);
    setSelectedDay(1);
    if (!options?.stayOnTab) {
      setActiveTab('daily');
    }
    showToast(`${newSchedule.year}년 ${newSchedule.month}월 스케줄이 업데이트되었습니다.`);
  };

  const handleResetToInitial = () => {
    const initial = { ...INITIAL_SCHEDULES };
    setSchedules(initial);
    setActiveMonthKey(
      initial[todayMonthKey] ? todayMonthKey : INITIAL_DECEMBER_2026.monthKey
    );
    setSelectedDay(
      today.year === 2026 && today.month === 12 ? today.day : 1
    );
    showToast('기본 스케줄(2026년 12월 · 2027년 1월)로 초기화되었습니다.');
  };

  return (
    <div className="min-h-dvh bg-slate-50 flex flex-col max-w-lg mx-auto relative shadow-xl">
      {/* Top App Bar */}
      <header
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
        className="sticky top-0 z-30 bg-blue-900 text-white px-4 pb-3 shadow-md"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-blue-200 font-semibold tracking-wide">
              CPK 장치장 근무표
            </div>
            <h1 className="text-base font-extrabold truncate">
              {activeSchedule.title}
            </h1>
          </div>

          <div className="relative shrink-0">
            <select
              value={activeSchedule.monthKey}
              onChange={(e) => handleSelectMonth(e.target.value)}
              className="appearance-none bg-blue-800/90 hover:bg-blue-800 text-white text-xs font-bold pl-3 pr-7 py-2 rounded-xl border border-blue-700 focus:outline-none"
              aria-label="월 선택"
            >
              {sortedMonthKeys.map((key) => {
                const m = schedules[key];
                return (
                  <option key={key} value={key}>
                    {m.year}년 {m.month}월
                  </option>
                );
              })}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-blue-200 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          style={{ top: 'calc(4rem + env(safe-area-inset-top))' }}
          className="fixed left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 px-3.5 pt-3.5 pb-24">
        {activeTab === 'daily' && (
          <DailyView
            schedule={activeSchedule}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            shifts={settings.shifts}
            pinnedEmployeeName={settings.pinnedEmployeeName}
            onEditCell={(employeeId, employeeName, day, currentCode) =>
              setEditingCell({ employeeId, employeeName, day, currentCode })
            }
          />
        )}

        {activeTab === 'table' && (
          <MonthlyTableView
            schedule={activeSchedule}
            selectedDay={selectedDay}
            shifts={settings.shifts}
            pinnedEmployeeName={settings.pinnedEmployeeName}
            onEditCell={(employeeId, employeeName, day, currentCode) =>
              setEditingCell({ employeeId, employeeName, day, currentCode })
            }
            onAddEmployee={handleAddEmployee}
            onRenameEmployee={handleRenameEmployee}
            onMoveEmployee={handleMoveEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        )}

        {activeTab === 'upload' && (
          <ImageUploadView
            geminiApiKey={settings.geminiApiKey}
            onSaveApiKey={(key) =>
              setSettings((prev) => ({ ...prev, geminiApiKey: key }))
            }
            shifts={settings.shifts}
            currentEmployees={activeSchedule.employees.map((e) => e.name)}
            onApplySchedule={handleApplyNewSchedule}
            onGoToDaily={() => setActiveTab('daily')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            employeeNames={activeSchedule.employees.map((e) => e.name)}
            schedules={schedules}
            activeMonthKey={activeSchedule.monthKey}
            onUpdateSettings={setSettings}
            onRenameMonth={handleRenameMonth}
            onDeleteMonth={handleDeleteMonth}
            onImportSchedules={(data) => {
              setSchedules(data);
              const firstKey = Object.keys(data).sort().reverse()[0];
              if (firstKey) setActiveMonthKey(firstKey);
            }}
            onResetToInitial={handleResetToInitial}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-4 gap-1">
          {(
            [
              { key: 'daily', label: '일별 보기', icon: CalendarDays },
              { key: 'table', label: '전체표', icon: Table2 },
              { key: 'upload', label: '이미지 등록', icon: Camera },
              { key: 'settings', label: '설정', icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  isActive
                    ? 'text-blue-600 bg-blue-50/70'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span className="text-[11px] font-bold mt-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Edit Modal */}
      {editingCell && (
        <ShiftEditModal
          isOpen={true}
          employeeName={editingCell.employeeName}
          year={activeSchedule.year}
          month={activeSchedule.month}
          day={editingCell.day}
          currentCode={editingCell.currentCode}
          shifts={settings.shifts}
          onSelect={handleUpdateCell}
          onClose={() => setEditingCell(null)}
        />
      )}
    </div>
  );
}

export default App;
