import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Search, Star, Users, Edit3 } from 'lucide-react';
import type { MonthSchedule, ShiftDefinition } from '../types/schedule';
import { getDayType, getKoreanWeekday, getTodayInKorea } from '../utils/dateUtils';
import { ShiftBadge } from './ShiftBadge';

interface DailyViewProps {
  schedule: MonthSchedule;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  shifts: ShiftDefinition[];
  pinnedEmployeeName: string;
  onEditCell: (employeeId: string, employeeName: string, day: number, currentCode: string) => void;
}

type FilterMode = 'all' | 'working' | 'off';

export const DailyView: React.FC<DailyViewProps> = ({
  schedule,
  selectedDay,
  onSelectDay,
  shifts,
  pinnedEmployeeName,
  onEditCell,
}) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const stripRef = useRef<HTMLDivElement>(null);
  const today = getTodayInKorea();

  const isCurrentMonthToday =
    today.year === schedule.year && today.month === schedule.month;

  // Scroll selected day into view on mount or month change
  useEffect(() => {
    const container = stripRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLButtonElement>(
      `[data-day="${selectedDay}"]`
    );
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [selectedDay, schedule.monthKey]);

  const getShiftCategory = (code: string) => {
    if (!code) return 'other';
    if (['주', '휴', '년', '공'].includes(code)) return 'off';
    const def = shifts.find((s) => s.code === code);
    if (def) return def.category;
    return 'other';
  };

  // Compute summary stats for selectedDay
  let workingCount = 0;
  let offCount = 0;
  schedule.employees.forEach((emp) => {
    const code = emp.days[selectedDay] || '';
    if (!code) return;
    const cat = getShiftCategory(code);
    if (cat === 'off') offCount++;
    else workingCount++;
  });

  // Sort employees: pinned first, then original order
  const sortedEmployees = [...schedule.employees].sort((a, b) => {
    if (pinnedEmployeeName) {
      if (a.name === pinnedEmployeeName) return -1;
      if (b.name === pinnedEmployeeName) return 1;
    }
    return 0;
  });

  const filteredEmployees = sortedEmployees.filter((emp) => {
    if (searchQuery.trim() && !emp.name.includes(searchQuery.trim())) {
      return false;
    }
    const code = emp.days[selectedDay] || '';
    const cat = getShiftCategory(code);
    if (filterMode === 'working') return code !== '' && cat !== 'off';
    if (filterMode === 'off') return cat === 'off';
    return true;
  });

  const daysArray = Array.from({ length: schedule.daysInMonth }, (_, i) => i + 1);
  const selectedWeekday = getKoreanWeekday(schedule.year, schedule.month, selectedDay);

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Horizontal Date Strip */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-3">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-800">
              {schedule.month}월 {selectedDay}일 ({selectedWeekday})
            </span>
          </div>
          {isCurrentMonthToday && selectedDay !== today.day && (
            <button
              onClick={() => onSelectDay(today.day)}
              className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 active:scale-95"
            >
              오늘 ({today.day}일)
            </button>
          )}
        </div>

        <div
          ref={stripRef}
          className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {daysArray.map((day) => {
            const dow = getKoreanWeekday(schedule.year, schedule.month, day);
            const dayType = getDayType(schedule.year, schedule.month, day);
            const isSelected = day === selectedDay;
            const isToday = isCurrentMonthToday && day === today.day;

            return (
              <button
                key={day}
                data-day={day}
                onClick={() => onSelectDay(day)}
                className={`relative flex flex-col items-center justify-center min-w-[44px] h-[56px] rounded-xl transition-all shrink-0 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 scale-[1.03]'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    isSelected
                      ? 'text-blue-100'
                      : dayType === 'sun'
                      ? 'text-rose-500'
                      : dayType === 'sat'
                      ? 'text-blue-500'
                      : 'text-slate-400'
                  }`}
                >
                  {dow}
                </span>
                <span className="text-sm font-bold mt-0.5">{day}</span>
                {isToday && (
                  <span
                    className={`absolute bottom-1 w-1 h-1 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-blue-600'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary + Filter Bar */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 flex bg-slate-200/70 p-1 rounded-xl">
            {(
              [
                { key: 'all', label: `전체 ${schedule.employees.length}` },
                { key: 'working', label: `근무 ${workingCount}` },
                { key: 'off', label: `휴무·쉬는날 ${offCount}` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilterMode(tab.key)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  filterMode === tab.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="이름으로 검색..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Employee Cards */}
      <div className="flex flex-col gap-2">
        {filteredEmployees.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-400 text-sm">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
            조건에 맞는 인원이 없습니다.
          </div>
        ) : (
          filteredEmployees.map((emp) => {
            const code = emp.days[selectedDay] || '';
            const isOff = getShiftCategory(code) === 'off';
            const isPinned = pinnedEmployeeName === emp.name;
            const prevDayCode = selectedDay > 1 ? emp.days[selectedDay - 1] || '' : '';
            const nextDayCode =
              selectedDay < schedule.daysInMonth ? emp.days[selectedDay + 1] || '' : '';

            return (
              <button
                key={emp.id}
                onClick={() => onEditCell(emp.id, emp.name, selectedDay, code)}
                className={`w-full text-left rounded-2xl p-3.5 border transition-all active:scale-[0.99] flex items-center justify-between gap-3 ${
                  isPinned
                    ? 'bg-white border-blue-300 ring-1 ring-blue-100 shadow-sm'
                    : isOff
                    ? 'bg-slate-50/80 border-slate-200/70 opacity-85 hover:opacity-100'
                    : 'bg-white border-slate-100 shadow-xs hover:border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      isPinned
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {emp.name.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 text-[15px] truncate">
                        {emp.name}
                      </span>
                      {isPinned && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600">
                          <Star className="w-2.5 h-2.5 fill-blue-600" />
                          나
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      {selectedDay > 1 && (
                        <span>어제: {prevDayCode || '-'}</span>
                      )}
                      {selectedDay < schedule.daysInMonth && (
                        <span>내일: {nextDayCode || '-'}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <ShiftBadge code={code} shifts={shifts} size="lg" showTime />
                  <Edit3 className="w-3.5 h-3.5 text-slate-300" />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
