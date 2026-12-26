import React, { useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  CalendarPlus,
} from 'lucide-react';
import type { MonthSchedule, ShiftDefinition } from '../types/schedule';
import {
  mergeLegendIntoShifts,
  parseScheduleImageWithGemini,
  type ParsedLegendItem,
} from '../utils/imageParser';
import { formatMonthKey, getDaysInMonth, getKoreanWeekday } from '../utils/dateUtils';
import { ShiftBadge } from './ShiftBadge';
import { ShiftEditModal } from './ShiftEditModal';

interface ImageUploadViewProps {
  geminiApiKey: string;
  onSaveApiKey: (key: string) => void;
  shifts: ShiftDefinition[];
  currentEmployees: string[];
  onApplySchedule: (
    schedule: MonthSchedule,
    legend: ParsedLegendItem[],
    options?: { stayOnTab?: boolean }
  ) => void;
  onGoToDaily: () => void;
}

export const ImageUploadView: React.FC<ImageUploadViewProps> = ({
  geminiApiKey,
  onSaveApiKey,
  shifts,
  currentEmployees,
  onApplySchedule,
  onGoToDaily,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [apiKeyInput, setApiKeyInput] = useState(geminiApiKey);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [autoApplied, setAutoApplied] = useState(false);
  const [parsedSchedule, setParsedSchedule] = useState<MonthSchedule | null>(null);
  const [parsedLegend, setParsedLegend] = useState<ParsedLegendItem[]>([]);

  const [editingCell, setEditingCell] = useState<{
    empId: string;
    empName: string;
    day: number;
    code: string;
  } | null>(null);

  const effectiveShifts = mergeLegendIntoShifts(shifts, parsedLegend);

  const runRecognition = async (file: File, keyToUse: string) => {
    setIsParsing(true);
    setErrorMsg('');
    setAutoApplied(false);
    try {
      const result = await parseScheduleImageWithGemini(file, keyToUse);
      setParsedSchedule(result.schedule);
      setParsedLegend(result.legend);
      onApplySchedule(result.schedule, result.legend, { stayOnTab: true });
      setAutoApplied(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : '이미지 인식 중 오류가 발생했습니다.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    setSelectedFile(file);
    setErrorMsg('');
    setAutoApplied(false);
    setParsedSchedule(null);
    setParsedLegend([]);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const keyToUse = apiKeyInput.trim() || geminiApiKey.trim();
    if (keyToUse) {
      void runRecognition(file, keyToUse);
    }
  };

  const handleRunAI = async () => {
    if (!selectedFile) return;
    const keyToUse = apiKeyInput.trim() || geminiApiKey.trim();
    if (!keyToUse) {
      setErrorMsg('자동 인식을 위해 Gemini API 키를 입력해주세요.');
      return;
    }

    if (apiKeyInput.trim() !== geminiApiKey) {
      onSaveApiKey(apiKeyInput.trim());
    }

    await runRecognition(selectedFile, keyToUse);
  };

  const handleCreateBlankMonth = () => {
    const now = new Date();
    const nextMonth = now.getMonth() + 2;
    const year = nextMonth > 12 ? now.getFullYear() + 1 : now.getFullYear();
    const month = nextMonth > 12 ? 1 : nextMonth;
    const daysInMonth = getDaysInMonth(year, month);

    setParsedSchedule({
      monthKey: formatMonthKey(year, month),
      title: `CPK ${year}년 ${month}월 장치장 스케줄`,
      year,
      month,
      daysInMonth,
      updatedAt: new Date().toISOString(),
      employees: currentEmployees.map((name, idx) => ({
        id: `emp-${Date.now()}-${idx}`,
        name,
        days: {},
      })),
    });
    setParsedLegend([]);
    setErrorMsg('');
  };

  const handlePreviewCellUpdate = (newCode: string) => {
    if (!parsedSchedule || !editingCell) return;
    const updated: MonthSchedule = {
      ...parsedSchedule,
      employees: parsedSchedule.employees.map((emp) => {
        if (emp.id !== editingCell.empId) return emp;
        const nextDays = { ...emp.days };
        if (newCode) {
          nextDays[editingCell.day] = newCode;
        } else {
          delete nextDays[editingCell.day];
        }
        return { ...emp, days: nextDays };
      }),
    };
    setParsedSchedule(updated);
    if (autoApplied) {
      onApplySchedule(updated, parsedLegend, { stayOnTab: true });
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header Info */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-4 text-white shadow-md">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-blue-200" />
          <h2 className="text-base font-bold">스케줄표 이미지 자동 등록</h2>
        </div>
        <p className="text-xs text-blue-100 leading-relaxed">
          새 달의 근무표 사진을 찍거나 갤러리에서 올리면 AI가 날짜·인원·범례 시간까지 자동으로 읽어 내 기기에 저장합니다.
        </p>
      </div>

      {/* Upload Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => cameraInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-1.5 bg-white border-2 border-dashed border-blue-200 hover:border-blue-400 rounded-2xl py-5 px-3 text-blue-700 active:scale-[0.98] transition-all shadow-xs"
        >
          <Camera className="w-7 h-7" />
          <span className="text-sm font-bold">사진 촬영</span>
          <span className="text-[11px] text-slate-400">카메라 바로 열기</span>
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-1.5 bg-white border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl py-5 px-3 text-slate-700 active:scale-[0.98] transition-all shadow-xs"
        >
          <ImagePlus className="w-7 h-7 text-indigo-600" />
          <span className="text-sm font-bold">이미지 선택</span>
          <span className="text-[11px] text-slate-400">갤러리 / 파일</span>
        </button>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFileSelected(e.target.files?.[0])}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileSelected(e.target.files?.[0])}
        />
      </div>

      {/* Image Preview + API Key + Run Button */}
      {previewUrl && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-col gap-3">
          <div className="text-xs font-bold text-slate-500">
            원본 이미지 (인식 결과와 비교해 보세요)
          </div>
          <img
            src={previewUrl}
            alt="업로드된 스케줄 이미지"
            className="w-full max-h-72 object-contain rounded-xl bg-slate-100 border border-slate-200"
          />

          {!geminiApiKey && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 mb-1.5">
                <KeyRound className="w-4 h-4" />
                Gemini API 키 입력 (최초 1회)
              </div>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza... 로 시작하는 API 키"
                className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <p className="text-[11px] text-amber-700 mt-1">
                입력한 키는 이 기기(브라우저)에만 안전하게 저장됩니다.
              </p>
            </div>
          )}

          <button
            onClick={handleRunAI}
            disabled={isParsing}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
          >
            {isParsing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                이미지에서 근무표 인식 중...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {parsedSchedule ? '이미지 다시 인식하기' : 'AI로 스케줄 자동 인식하기'}
              </>
            )}
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex items-start gap-2 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Parsed Preview & Correction */}
      {parsedSchedule && (
        <div className="bg-white rounded-2xl border-2 border-emerald-300 p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              {autoApplied
                ? `${parsedSchedule.year}년 ${parsedSchedule.month}월 자동 업데이트 완료 (${parsedSchedule.employees.length}명)`
                : `인식 결과 검토 (${parsedSchedule.employees.length}명)`}
            </div>
          </div>

          {parsedLegend.length > 0 && (
            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
              <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                이미지에서 인식된 근무시간 범례
              </div>
              <div className="flex flex-wrap gap-1.5">
                {parsedLegend.map((item) => (
                  <span
                    key={item.code}
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700"
                  >
                    {item.code}: {item.time}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                연도
              </label>
              <input
                type="number"
                value={parsedSchedule.year}
                onChange={(e) => {
                  const y = Number(e.target.value) || parsedSchedule.year;
                  const daysInMonth = getDaysInMonth(y, parsedSchedule.month);
                  setParsedSchedule({
                    ...parsedSchedule,
                    year: y,
                    daysInMonth,
                    monthKey: formatMonthKey(y, parsedSchedule.month),
                  });
                }}
                className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                월
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={parsedSchedule.month}
                onChange={(e) => {
                  const m = Math.min(12, Math.max(1, Number(e.target.value) || 1));
                  const daysInMonth = getDaysInMonth(parsedSchedule.year, m);
                  setParsedSchedule({
                    ...parsedSchedule,
                    month: m,
                    daysInMonth,
                    monthKey: formatMonthKey(parsedSchedule.year, m),
                  });
                }}
                className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              스케줄 제목
            </label>
            <input
              type="text"
              value={parsedSchedule.title}
              onChange={(e) =>
                setParsedSchedule({ ...parsedSchedule, title: e.target.value })
              }
              className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <p className="text-[11px] text-slate-500">
            위 원본 사진과 비교해 잘못 인식된 칸이 있다면 셀을 눌러 바로 수정한 뒤 저장하세요.
          </p>

          <div className="overflow-x-auto max-h-72 border border-slate-200 rounded-xl">
            <table className="border-collapse text-center w-max min-w-full">
              <thead className="sticky top-0 bg-slate-100 z-10">
                <tr>
                  <th className="sticky left-0 z-20 bg-slate-100 border-b border-r border-slate-200 px-2.5 py-1.5 text-[11px] font-bold">
                    이름
                  </th>
                  {Array.from(
                    { length: parsedSchedule.daysInMonth },
                    (_, i) => i + 1
                  ).map((d) => (
                    <th
                      key={d}
                      className="border-b border-r border-slate-200 px-1 py-1 text-[10px] font-bold min-w-[38px]"
                    >
                      <div>{d}</div>
                      <div className="text-slate-400">
                        {getKoreanWeekday(
                          parsedSchedule.year,
                          parsedSchedule.month,
                          d
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsedSchedule.employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="sticky left-0 z-10 bg-white border-b border-r border-slate-200 px-2 py-1.5 text-xs font-bold whitespace-nowrap">
                      {emp.name}
                    </td>
                    {Array.from(
                      { length: parsedSchedule.daysInMonth },
                      (_, i) => i + 1
                    ).map((d) => {
                      const code = emp.days[d] || '';
                      return (
                        <td
                          key={d}
                          onClick={() =>
                            setEditingCell({
                              empId: emp.id,
                              empName: emp.name,
                              day: d,
                              code,
                            })
                          }
                          className="border-b border-r border-slate-100 p-0.5 cursor-pointer"
                        >
                          <ShiftBadge code={code} shifts={effectiveShifts} size="sm" />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {autoApplied ? (
            <button
              onClick={onGoToDaily}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm active:scale-[0.99]"
            >
              일별 보기에서 바로 확인하기
            </button>
          ) : (
            <button
              onClick={() => {
                onApplySchedule(parsedSchedule, parsedLegend);
                setParsedSchedule(null);
                setParsedLegend([]);
                setPreviewUrl('');
                setSelectedFile(null);
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm active:scale-[0.99]"
            >
              {parsedSchedule.year}년 {parsedSchedule.month}월 스케줄로 저장 및 적용
            </button>
          )}
        </div>
      )}

      {/* Manual New Month Fallback */}
      {!parsedSchedule && (
        <button
          onClick={handleCreateBlankMonth}
          className="w-full py-3 px-4 rounded-2xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-slate-50"
        >
          <CalendarPlus className="w-4 h-4 text-slate-400" />
          이미지 없이 새 달 빈 스케줄 만들기
        </button>
      )}

      {editingCell && parsedSchedule && (
        <ShiftEditModal
          isOpen={true}
          employeeName={editingCell.empName}
          year={parsedSchedule.year}
          month={parsedSchedule.month}
          day={editingCell.day}
          currentCode={editingCell.code}
          shifts={effectiveShifts}
          onSelect={handlePreviewCellUpdate}
          onClose={() => setEditingCell(null)}
        />
      )}
    </div>
  );
};
