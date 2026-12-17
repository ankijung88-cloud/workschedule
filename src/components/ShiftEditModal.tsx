import React, { useState } from 'react';
import { X, Eraser, Check } from 'lucide-react';
import type { ShiftDefinition } from '../types/schedule';
import { getKoreanWeekday } from '../utils/dateUtils';

interface ShiftEditModalProps {
  isOpen: boolean;
  employeeName: string;
  year: number;
  month: number;
  day: number;
  currentCode: string;
  shifts: ShiftDefinition[];
  onSelect: (newCode: string) => void;
  onClose: () => void;
}

export const ShiftEditModal: React.FC<ShiftEditModalProps> = ({
  isOpen,
  employeeName,
  year,
  month,
  day,
  currentCode,
  shifts,
  onSelect,
  onClose,
}) => {
  const [customCode, setCustomCode] = useState(currentCode);

  if (!isOpen) return null;

  const weekday = getKoreanWeekday(year, month, day);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 pb-8 sm:pb-5 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle for mobile feel */}
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-semibold text-blue-600">
              {year}년 {month}월 {day}일 ({weekday})
            </p>
            <h3 className="text-lg font-bold text-slate-900">
              {employeeName} 근무 수정
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {shifts.map((shift) => {
            const isSelected = currentCode === shift.code;
            return (
              <button
                key={shift.code}
                onClick={() => {
                  onSelect(shift.code);
                  onClose();
                }}
                style={{
                  backgroundColor: shift.colorBg,
                  color: shift.colorText,
                  borderColor: isSelected ? shift.colorText : shift.colorBorder,
                }}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border-2 transition-transform active:scale-95 ${
                  isSelected ? 'ring-2 ring-offset-1 ring-blue-500 shadow-sm' : ''
                }`}
              >
                <span className="text-base font-extrabold">{shift.code}</span>
                {shift.time && (
                  <span className="text-[11px] font-medium opacity-80 mt-0.5">
                    {shift.time}
                  </span>
                )}
              </button>
            );
          })}

          <button
            onClick={() => {
              onSelect('');
              onClose();
            }}
            className="flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:bg-slate-100 active:scale-95"
          >
            <Eraser className="w-4 h-4 mb-0.5" />
            <span className="text-xs font-semibold">비우기</span>
          </button>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">
            직접 입력 (기타 근무 코드)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              placeholder="예: A8, 교육, 반차"
              className="flex-1 px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => {
                onSelect(customCode.trim());
                onClose();
              }}
              className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 active:scale-95 flex items-center gap-1"
            >
              <Check className="w-4 h-4" />
              저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
