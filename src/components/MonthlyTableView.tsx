import React, { useState } from 'react';
import {
  UserPlus,
  Trash2,
  Check,
  X,
  Pencil,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import type { MonthSchedule, ShiftDefinition } from '../types/schedule';
import { getDayType, getKoreanWeekday } from '../utils/dateUtils';
import { ShiftBadge } from './ShiftBadge';

interface MonthlyTableViewProps {
  schedule: MonthSchedule;
  selectedDay: number;
  shifts: ShiftDefinition[];
  pinnedEmployeeName: string;
  onEditCell: (
    employeeId: string,
    employeeName: string,
    day: number,
    currentCode: string
  ) => void;
  onAddEmployee: (name: string) => void;
  onRenameEmployee: (employeeId: string, newName: string) => void;
  onMoveEmployee: (employeeId: string, direction: 'up' | 'down') => void;
  onDeleteEmployee: (employeeId: string) => void;
}

export const MonthlyTableView: React.FC<MonthlyTableViewProps> = ({
  schedule,
  selectedDay,
  shifts,
  pinnedEmployeeName,
  onEditCell,
  onAddEmployee,
  onRenameEmployee,
  onMoveEmployee,
  onDeleteEmployee,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [manageMode, setManageMode] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  const days = Array.from({ length: schedule.daysInMonth }, (_, i) => i + 1);

  const handleAdd = () => {
    if (!newName.trim()) return;
    onAddEmployee(newName.trim());
    setNewName('');
    setIsAdding(false);
  };

  const commitRename = () => {
    if (renamingId && renameText.trim()) {
      onRenameEmployee(renamingId, renameText.trim());
    }
    setRenamingId(null);
    setRenameText('');
  };

  return (
    <div className="flex flex-col gap-3 pb-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="text-xs text-slate-500 font-medium">
          {manageMode
            ? '이름 수정, 순서 이동, 삭제가 가능합니다.'
            : '셀을 터치하면 근무를 바로 수정할 수 있습니다.'}
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              setManageMode((v) => !v);
              setRenamingId(null);
            }}
            className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
              manageMode
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            {manageMode ? '관리 완료' : '인원 관리'}
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-600 text-white flex items-center gap-1 active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
            추가
          </button>
        </div>
      </div>

      {isAdding && (
        <div className="bg-white rounded-xl border border-blue-200 p-3 flex items-center gap-2 shadow-sm">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="새 인원 이름 입력"
            autoFocus
            className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <button
            onClick={handleAdd}
            className="p-2 rounded-lg bg-blue-600 text-white"
            aria-label="추가 확인"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setIsAdding(false);
              setNewName('');
            }}
            className="p-2 rounded-lg bg-slate-100 text-slate-500"
            aria-label="취소"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[68vh] overflow-y-auto">
          <table className="border-collapse text-center w-max min-w-full">
            <thead className="sticky top-0 z-20 bg-slate-100 shadow-xs">
              <tr>
                <th className="sticky left-0 z-30 bg-slate-100 border-b border-r border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 min-w-[78px]">
                  구분
                </th>
                {days.map((day) => {
                  const dow = getKoreanWeekday(schedule.year, schedule.month, day);
                  const dayType = getDayType(schedule.year, schedule.month, day);
                  const isSelected = day === selectedDay;

                  return (
                    <th
                      key={day}
                      className={`border-b border-r border-slate-200 px-1.5 py-1.5 min-w-[44px] ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : dayType !== 'weekday'
                          ? 'bg-slate-200/70'
                          : 'bg-slate-100'
                      }`}
                    >
                      <div className="text-[11px] font-bold leading-tight">{day}</div>
                      <div
                        className={`text-[10px] font-semibold leading-tight mt-0.5 ${
                          isSelected
                            ? 'text-blue-100'
                            : dayType === 'sun'
                            ? 'text-rose-500'
                            : dayType === 'sat'
                            ? 'text-blue-600'
                            : 'text-slate-500'
                        }`}
                      >
                        {dow}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {schedule.employees.map((emp, empIdx) => {
                const isPinned = pinnedEmployeeName === emp.name;
                const isRenaming = renamingId === emp.id;

                return (
                  <tr
                    key={emp.id}
                    className={isPinned ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'}
                  >
                    <td
                      className={`sticky left-0 z-10 border-b border-r border-slate-200 px-2 py-2 text-xs font-bold whitespace-nowrap ${
                        isPinned
                          ? 'bg-blue-50 text-blue-800'
                          : 'bg-white text-slate-800'
                      }`}
                    >
                      {isRenaming ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && commitRename()}
                            autoFocus
                            className="w-16 px-1.5 py-0.5 text-xs border border-blue-400 rounded bg-white text-slate-900"
                          />
                          <button
                            onClick={commitRename}
                            className="p-0.5 text-blue-600"
                            aria-label="이름 저장"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-1.5">
                          <span>{emp.name}</span>
                          {manageMode && (
                            <div className="flex items-center gap-0.5">
                              <button
                                onClick={() => onMoveEmployee(emp.id, 'up')}
                                disabled={empIdx === 0}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                                aria-label="위로 이동"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => onMoveEmployee(emp.id, 'down')}
                                disabled={empIdx === schedule.employees.length - 1}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                                aria-label="아래로 이동"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => {
                                  setRenamingId(emp.id);
                                  setRenameText(emp.name);
                                }}
                                className="p-0.5 text-blue-500 hover:bg-blue-50 rounded"
                                aria-label={`${emp.name} 이름 수정`}
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => onDeleteEmployee(emp.id)}
                                className="p-0.5 text-rose-500 hover:bg-rose-50 rounded"
                                aria-label={`${emp.name} 삭제`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    {days.map((day) => {
                      const code = emp.days[day] || '';
                      const dayType = getDayType(schedule.year, schedule.month, day);
                      const isSelected = day === selectedDay;
                      return (
                        <td
                          key={day}
                          onClick={() => onEditCell(emp.id, emp.name, day, code)}
                          className={`border-b border-r border-slate-100 p-1 cursor-pointer active:bg-blue-100 ${
                            isSelected
                              ? 'bg-blue-50/70'
                              : dayType !== 'weekday'
                              ? 'bg-slate-50/80'
                              : ''
                          }`}
                        >
                          <ShiftBadge code={code} shifts={shifts} size="sm" />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
