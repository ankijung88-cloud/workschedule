import React, { useState } from 'react';
import { Calendar as CalendarIcon, Edit3, Star } from 'lucide-react';
import type { MonthSchedule, ShiftDefinition } from '../types/schedule';
import { getDayType, getKoreanWeekday, getTodayInKorea } from '../utils/dateUtils';
import { ShiftBadge } from './ShiftBadge';

interface CalendarViewProps {
  schedule: MonthSchedule;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  shifts: ShiftDefinition[];
  pinnedEmployeeName: string;
  onEditCell: (
    employeeId: string,
    employeeName: string,
    day: number,
    currentCode: string
  ) => void;
}

const WEEKDAY_HEADERS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export const CalendarView: React.FC<CalendarViewProps> = ({
  schedule,
  selectedDay,
  onSelectDay,
  shifts,
  pinnedEmployeeName,
  onEditCell,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string>(() => {
    if (pinnedEmployeeName) {
      const pinned = schedule.employees.find((e) => e.name === pinnedEmployeeName);
      if (pinned) return pinned.id;
    }
    return schedule.employees[0]?.id || '';
  });

  const activeEmployee =
    schedule.employees.find((e) => e.id === selectedEmpId) ||
    (pinnedEmployeeName
      ? schedule.employees.find((e) => e.name === pinnedEmployeeName)
      : undefined) ||
    schedule.employees[0];

  const today = getTodayInKorea();
  const isCurrentMonthToday =
    today.year === schedule.year && today.month === schedule.month;

  const firstDayOfWeek = new Date(schedule.year, schedule.month - 1, 1).getDay();
  const leadingBlanks = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  const days = Array.from({ length: schedule.daysInMonth }, (_, i) => i + 1);

  const getShiftDef = (code: string) => shifts.find((s) => s.code === code);
  const isOffCode = (code: string) => {
    if (!code) return false;
    if (['주', '휴', '년', '공'].includes(code)) return true;
    return getShiftDef(code)?.category === 'off';
  };

  // Monthly stats for selected employee
  let workDays = 0;
  let offDays = 0;
  if (activeEmployee) {
    for (let d = 1; d <= schedule.daysInMonth; d++) {
      const c = activeEmployee.days[d] || '';
      if (!c) continue;
      if (isOffCode(c)) offDays++;
      else workDays++;
    }
  }

  const selectedDayWeekday = getKoreanWeekday(
    schedule.year,
    schedule.month,
    selectedDay
  );
  const activeEmpSelectedCode = activeEmployee?.days[selectedDay] || '';

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Employee Quick Selector Pills */}
      <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-xs">
        <div className="flex items-center justify-between mb-2 px-0.5">
          <div className="flex items-center gap-1.5">
            <CalendarIcon className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-slate-700">
              인원별 월간 달력
            </span>
          </div>
          {activeEmployee && (
            <span className="text-[11px] font-semibold text-slate-500">
              근무 <strong className="text-blue-600">{workDays}</strong> · 휴무{' '}
              <strong className="text-slate-700">{offDays}</strong>
            </span>
          )}
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {schedule.employees.map((emp) => {
            const isSelected = activeEmployee?.id === emp.id;
            const isPinned = pinnedEmployeeName === emp.name;
            return (
              <button
                key={emp.id}
                onClick={() => setSelectedEmpId(emp.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1 transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isPinned && (
                  <Star
                    className={`w-3 h-3 ${
                      isSelected ? 'fill-white text-white' : 'fill-blue-600 text-blue-600'
                    }`}
                  />
                )}
                <span>{emp.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 7-Column Calendar Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 shadow-sm">
        <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
          {WEEKDAY_HEADERS.map((w, idx) => (
            <div
              key={w}
              className={`text-[11px] font-bold py-1 ${
                idx === 0
                  ? 'text-rose-500'
                  : idx === 6
                  ? 'text-blue-600'
                  : 'text-slate-400'
              }`}
            >
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {leadingBlanks.map((b) => (
            <div key={`blank-${b}`} className="h-[60px]" />
          ))}

          {days.map((day) => {
            const code = activeEmployee?.days[day] || '';
            const def = code ? getShiftDef(code) : undefined;
            const dayType = getDayType(schedule.year, schedule.month, day);
            const isSelected = day === selectedDay;
            const isToday = isCurrentMonthToday && day === today.day;
            const isOff = isOffCode(code);

            return (
              <button
                key={day}
                onClick={() => onSelectDay(day)}
                className={`h-[60px] rounded-xl p-1 flex flex-col items-center justify-between border transition-all active:scale-95 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/30'
                    : isOff
                    ? 'border-slate-100 bg-slate-50/70'
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <div className="w-full flex items-center justify-between px-0.5">
                  <span
                    className={`text-[11px] font-bold leading-none ${
                      isSelected
                        ? 'text-blue-700'
                        : dayType === 'sun'
                        ? 'text-rose-500'
                        : dayType === 'sat'
                        ? 'text-blue-600'
                        : 'text-slate-700'
                    }`}
                  >
                    {day}
                  </span>
                  {isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                  )}
                </div>

                <div className="flex flex-col items-center justify-center flex-1 w-full">
                  {code ? (
                    <>
                      <span
                        style={{
                          backgroundColor: def?.colorBg ?? '#f3f4f6',
                          color: def?.colorText ?? '#374151',
                          borderColor: def?.colorBorder ?? '#e5e7eb',
                        }}
                        className="w-full text-center py-0.5 rounded-md border text-[11px] font-extrabold leading-tight"
                      >
                        {code}
                      </span>
                      {def?.time && !isOff && def.time !== code && (
                        <span className="text-[9px] text-slate-400 font-medium leading-none mt-0.5">
                          {def.time}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-[11px] text-slate-300">-</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail & Quick Edit */}
      {activeEmployee && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-xs font-bold text-blue-600">
                {schedule.month}월 {selectedDay}일 ({selectedDayWeekday})
              </div>
              <div className="text-sm font-extrabold text-slate-900">
                {activeEmployee.name} 근무 상세
              </div>
            </div>
            <button
              onClick={() =>
                onEditCell(
                  activeEmployee.id,
                  activeEmployee.name,
                  selectedDay,
                  activeEmpSelectedCode
                )
              }
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold active:scale-95"
            >
              <ShiftBadge
                code={activeEmpSelectedCode}
                shifts={shifts}
                size="sm"
                showTime
              />
              <Edit3 className="w-3.5 h-3.5" />
              수정
            </button>
          </div>

          <div className="pt-2.5 border-t border-slate-100">
            <div className="text-[11px] font-bold text-slate-400 mb-2">
              이날 전체 인원 근무 현황 (터치하여 수정)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {schedule.employees.map((emp) => {
                const c = emp.days[selectedDay] || '';
                const isActive = emp.id === activeEmployee.id;
                return (
                  <button
                    key={emp.id}
                    onClick={() => onEditCell(emp.id, emp.name, selectedDay, c)}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-xl border text-left active:scale-[0.98] ${
                      isActive
                        ? 'bg-blue-50/60 border-blue-200'
                        : 'bg-slate-50 border-slate-100'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {emp.name}
                    </span>
                    <ShiftBadge code={c} shifts={shifts} size="sm" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
