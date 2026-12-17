import React from 'react';
import type { ShiftDefinition } from '../types/schedule';

interface ShiftBadgeProps {
  code: string;
  shifts: ShiftDefinition[];
  size?: 'sm' | 'md' | 'lg';
  showTime?: boolean;
}

export const ShiftBadge: React.FC<ShiftBadgeProps> = ({
  code,
  shifts,
  size = 'md',
  showTime = false,
}) => {
  const trimmed = code?.trim() || '';
  if (!trimmed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400 font-medium ${
          size === 'sm'
            ? 'px-1.5 py-0.5 text-[11px] min-w-[30px]'
            : size === 'lg'
            ? 'px-3 py-1.5 text-sm min-w-[52px]'
            : 'px-2.5 py-1 text-xs min-w-[42px]'
        }`}
      >
        -
      </span>
    );
  }

  const def = shifts.find((s) => s.code === trimmed);
  const bg = def?.colorBg ?? '#f3f4f6';
  const text = def?.colorText ?? '#374151';
  const border = def?.colorBorder ?? '#e5e7eb';

  const sizeClass =
    size === 'sm'
      ? 'px-1.5 py-0.5 text-[11px] min-w-[30px]'
      : size === 'lg'
      ? 'px-3.5 py-1.5 text-sm min-w-[56px]'
      : 'px-2.5 py-1 text-xs min-w-[44px]';

  return (
    <span
      style={{ backgroundColor: bg, color: text, borderColor: border }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-bold tracking-tight ${sizeClass}`}
    >
      <span>{trimmed}</span>
      {showTime && def?.time && def.time !== trimmed && (
        <span className="font-normal opacity-80 text-[0.85em]">{def.time}</span>
      )}
    </span>
  );
};
