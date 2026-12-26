import React, { useRef, useState } from 'react';
import {
  Star,
  Clock,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Pencil,
  Check,
  Smartphone,
  Calendar,
  CalendarPlus,
  Share2,
  Link2,
} from 'lucide-react';
import type { AppSettings, MonthSchedule, ShiftDefinition } from '../types/schedule';
import { ShiftBadge } from './ShiftBadge';

interface SettingsViewProps {
  settings: AppSettings;
  employeeNames: string[];
  schedules: Record<string, MonthSchedule>;
  activeMonthKey: string;
  onUpdateSettings: (next: AppSettings) => void;
  onCreateMonth: (year: number, month: number) => void;
  onRenameMonth: (monthKey: string, newTitle: string) => void;
  onDeleteMonth: (monthKey: string) => void;
  onShareActiveMonth: () => void;
  onImportFromShareLink: (linkText: string) => Promise<void>;
  onImportSchedules: (data: Record<string, MonthSchedule>) => void;
  onResetToInitial: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  employeeNames,
  schedules,
  activeMonthKey,
  onUpdateSettings,
  onCreateMonth,
  onRenameMonth,
  onDeleteMonth,
  onShareActiveMonth,
  onImportFromShareLink,
  onImportSchedules,
  onResetToInitial,
}) => {
  const [newCode, setNewCode] = useState('');
  const [shareLinkInput, setShareLinkInput] = useState('');
  const [shareLinkError, setShareLinkError] = useState('');
  const [newTime, setNewTime] = useState('');
  const [editingShiftCode, setEditingShiftCode] = useState<string | null>(null);
  const [editingShiftTime, setEditingShiftTime] = useState('');
  const [editingMonthKey, setEditingMonthKey] = useState<string | null>(null);
  const [editingMonthTitle, setEditingMonthTitle] = useState('');
  const [isCreatingMonth, setIsCreatingMonth] = useState(false);
  const [newYear, setNewYear] = useState(2027);
  const [newMonth, setNewMonth] = useState(2);
  const importInputRef = useRef<HTMLInputElement>(null);

  const sortedMonthKeys = Object.keys(schedules).sort().reverse();

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(schedules, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workschedule-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as Record<
          string,
          MonthSchedule
        >;
        if (parsed && typeof parsed === 'object') {
          onImportSchedules(parsed);
          alert('스케줄 백업을 성공적으로 불러왔습니다.');
        }
      } catch {
        alert('올바른 JSON 백업 파일이 아닙니다.');
      }
    };
    reader.readAsText(file);
  };

  const handleAddShift = () => {
    const code = newCode.trim();
    if (!code) return;
    if (settings.shifts.some((s) => s.code === code)) {
      alert('이미 존재하는 근무 코드입니다.');
      return;
    }
    const added: ShiftDefinition = {
      code,
      label: newTime.trim() ? `${code} (${newTime.trim()})` : code,
      time: newTime.trim() || undefined,
      category: 'other',
      colorBg: '#f3e8ff',
      colorText: '#7e22ce',
      colorBorder: '#e9d5ff',
    };
    onUpdateSettings({
      ...settings,
      shifts: [...settings.shifts, added],
    });
    setNewCode('');
    setNewTime('');
  };

  const handleSaveShiftTime = (code: string) => {
    const time = editingShiftTime.trim();
    onUpdateSettings({
      ...settings,
      shifts: settings.shifts.map((s) =>
        s.code === code
          ? {
              ...s,
              time: time || undefined,
              label: time ? `${s.code} (${time})` : s.code,
            }
          : s
      ),
    });
    setEditingShiftCode(null);
    setEditingShiftTime('');
  };

  const handleDeleteShift = (code: string) => {
    if (!window.confirm(`'${code}' 근무 코드를 삭제할까요?`)) return;
    onUpdateSettings({
      ...settings,
      shifts: settings.shifts.filter((s) => s.code !== code),
    });
  };

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Device Storage Status */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
        <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-1">
          <Smartphone className="w-4 h-4" />
          이 기기(모바일) 저장소 사용 중
        </div>
        <p className="text-xs text-emerald-700 leading-relaxed">
          모든 스케줄 수정, 인원 변경 내역은 서버가 아닌 현재 사용 중인 기기에 직접 저장되며, 인터넷 없이도 바로 조회·수정할 수 있습니다.
        </p>
      </div>

      {/* Share & Receive Schedule */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">
            다른 사람과 스케줄 공유하기
          </h3>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          추가·수정한 현재 월 스케줄을 링크로 만들어 카카오톡이나 문자로 보낼 수 있습니다. 상대방이 링크를 열면 자신의 모바일에 바로 저장됩니다.
        </p>
        <button
          onClick={onShareActiveMonth}
          className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.99]"
        >
          <Share2 className="w-4 h-4" />
          현재 월 스케줄 공유 링크 보내기
        </button>

        <div className="pt-2 border-t border-slate-100">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
            <Link2 className="w-3.5 h-3.5 text-slate-500" />
            공유받은 링크 직접 불러오기
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={shareLinkInput}
              onChange={(e) => {
                setShareLinkInput(e.target.value);
                setShareLinkError('');
              }}
              placeholder="공유받은 주소(https://...#share=...) 붙여넣기"
              className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={async () => {
                if (!shareLinkInput.trim()) return;
                try {
                  setShareLinkError('');
                  await onImportFromShareLink(shareLinkInput);
                  setShareLinkInput('');
                } catch (err) {
                  setShareLinkError(
                    err instanceof Error ? err.message : '링크를 읽을 수 없습니다.'
                  );
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold shrink-0"
            >
              불러오기
            </button>
          </div>
          {shareLinkError && (
            <p className="text-[11px] text-rose-600 mt-1">{shareLinkError}</p>
          )}
        </div>
      </div>

      {/* Stored Months CRUD */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              저장된 월별 스케줄 ({sortedMonthKeys.length}개)
            </h3>
          </div>
          <button
            onClick={() => setIsCreatingMonth((v) => !v)}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-600 text-white flex items-center gap-1 active:scale-95"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            새 달 추가
          </button>
        </div>

        {isCreatingMonth && (
          <div className="mb-3 p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center gap-2">
            <input
              type="number"
              value={newYear}
              onChange={(e) => setNewYear(Number(e.target.value) || 2027)}
              className="w-20 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            />
            <span className="text-xs font-bold text-slate-600">년</span>
            <input
              type="number"
              min={1}
              max={12}
              value={newMonth}
              onChange={(e) =>
                setNewMonth(Math.min(12, Math.max(1, Number(e.target.value) || 1)))
              }
              className="w-14 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            />
            <span className="text-xs font-bold text-slate-600">월</span>
            <button
              onClick={() => {
                onCreateMonth(newYear, newMonth);
                setIsCreatingMonth(false);
              }}
              className="ml-auto px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
            >
              생성
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          {sortedMonthKeys.map((key) => {
            const m = schedules[key];
            const isActive = key === activeMonthKey;
            const isEditing = editingMonthKey === key;

            return (
              <div
                key={key}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border ${
                  isActive
                    ? 'bg-blue-50/60 border-blue-200'
                    : 'bg-slate-50 border-slate-100'
                }`}
              >
                {isEditing ? (
                  <div className="flex-1 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editingMonthTitle}
                      onChange={(e) => setEditingMonthTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && editingMonthTitle.trim()) {
                          onRenameMonth(key, editingMonthTitle.trim());
                          setEditingMonthKey(null);
                        }
                      }}
                      autoFocus
                      className="flex-1 px-2 py-1 text-xs bg-white border border-blue-300 rounded-lg"
                    />
                    <button
                      onClick={() => {
                        if (editingMonthTitle.trim()) {
                          onRenameMonth(key, editingMonthTitle.trim());
                        }
                        setEditingMonthKey(null);
                      }}
                      className="p-1.5 rounded-lg bg-blue-600 text-white"
                      aria-label="저장"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">
                        {m.title}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {m.year}년 {m.month}월 · {m.employees.length}명
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingMonthKey(key);
                          setEditingMonthTitle(m.title);
                        }}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                        aria-label="제목 수정"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {sortedMonthKeys.length > 1 && (
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `${m.year}년 ${m.month}월 스케줄을 삭제할까요?`
                              )
                            ) {
                              onDeleteMonth(key);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          aria-label="월 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pin My Name */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <Star className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">내 이름 고정</h3>
        </div>
        <p className="text-xs text-slate-500 mb-2.5">
          선택한 인원의 스케줄이 일별 화면 맨 위에 표시됩니다.
        </p>
        <select
          value={settings.pinnedEmployeeName}
          onChange={(e) =>
            onUpdateSettings({
              ...settings,
              pinnedEmployeeName: e.target.value,
            })
          }
          className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">고정 안 함</option>
          {employeeNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Shift Legend CRUD */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">근무 코드 · 시간 관리</h3>
        </div>
        <div className="flex flex-col gap-1.5 mb-3">
          {settings.shifts.map((s) => {
            const isEditing = editingShiftCode === s.code;
            return (
              <div
                key={s.code}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center gap-2.5">
                  <ShiftBadge code={s.code} shifts={settings.shifts} size="sm" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingShiftTime}
                      onChange={(e) => setEditingShiftTime(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === 'Enter' && handleSaveShiftTime(s.code)
                      }
                      placeholder="시간/설명"
                      autoFocus
                      className="w-24 px-2 py-1 text-xs bg-white border border-blue-300 rounded-md"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-slate-600">
                      {s.time || s.label}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <button
                      onClick={() => handleSaveShiftTime(s.code)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      aria-label="저장"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingShiftCode(s.code);
                        setEditingShiftTime(s.time || '');
                      }}
                      className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                      aria-label="수정"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteShift(s.code)}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                    aria-label="삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="코드 (예: N1)"
            className="w-24 px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            placeholder="시간/설명 (예: 22:00)"
            className="flex-1 px-2.5 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <button
            onClick={handleAddShift}
            className="px-3 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            추가
          </button>
        </div>
      </div>

      {/* Backup / Restore / Reset */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col gap-2">
        <h3 className="text-sm font-bold text-slate-900 mb-1">데이터 백업 및 초기화</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleExportJson}
            className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            백업 내보내기
          </button>
          <button
            onClick={() => importInputRef.current?.click()}
            className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            백업 불러오기
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => handleImportJson(e.target.files?.[0])}
          />
        </div>

        <button
          onClick={() => {
            if (
              window.confirm(
                '기본 스케줄(2026년 12월 · 2027년 1월)로 초기화할까요? 직접 수정한 내용이 사라집니다.'
              )
            ) {
              onResetToInitial();
            }
          }}
          className="mt-1 py-2.5 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" />
          기본 스케줄로 초기화
        </button>
      </div>
    </div>
  );
};
