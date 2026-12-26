import React, { useState } from 'react';
import { Download, Copy, Check, X, Users, Calendar } from 'lucide-react';
import type { MonthSchedule } from '../types/schedule';

interface ShareReceiveModalProps {
  sharedSchedule: MonthSchedule;
  alreadyExists: boolean;
  shareUrl?: string;
  onAccept: () => void;
  onDismiss: () => void;
}

export const ShareReceiveModal: React.FC<ShareReceiveModalProps> = ({
  sharedSchedule,
  alreadyExists,
  shareUrl,
  onAccept,
  onDismiss,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-[2px]"
      onClick={onDismiss}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 pb-8 sm:pb-5 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 mb-1.5">
              공유받은 스케줄
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              {sharedSchedule.title}
            </h3>
          </div>
          <button
            onClick={onDismiss}
            className="p-2 rounded-full text-slate-400 hover:bg-slate-100"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 mb-3 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>
              {sharedSchedule.year}년 {sharedSchedule.month}월 (1~
              {sharedSchedule.daysInMonth}일)
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>인원 {sharedSchedule.employees.length}명</span>
          </div>
          <div className="flex flex-wrap gap-1 pt-1">
            {sharedSchedule.employees.map((e) => (
              <span
                key={e.id}
                className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600"
              >
                {e.name}
              </span>
            ))}
          </div>
        </div>

        {alreadyExists ? (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 leading-relaxed">
            내 기기에 이미 <strong>{sharedSchedule.year}년 {sharedSchedule.month}월</strong> 스케줄이 있습니다. 저장하면 공유받은 최신 내용으로 업데이트됩니다.
          </p>
        ) : (
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            저장하면 내 기기의 월별 스케줄에 바로 추가되어 확인할 수 있습니다.
          </p>
        )}

        <div className="flex flex-col gap-2">
          <button
            onClick={onAccept}
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
          >
            <Download className="w-4 h-4" />
            내 기기에 저장 및 적용하기
          </button>

          {shareUrl && (
            <button
              onClick={handleCopy}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  링크 복사됨 (홈 화면 앱 → 설정에서 붙여넣기)
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  홈 화면 앱에서 열려면 링크 복사하기
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
