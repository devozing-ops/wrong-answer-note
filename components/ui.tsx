import type { ReactNode } from 'react';

const base =
  'inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const btnPrimary = `${base} bg-navy-700 text-white hover:bg-navy-800`;
export const btnSecondary = `${base} border border-navy-300 bg-white text-navy-800 hover:bg-navy-50`;
export const btnDanger = `${base} border border-red-300 bg-white text-red-700 hover:bg-red-50`;

export function ReviewBadge({ reviewed }: { reviewed: boolean }) {
  return reviewed ? (
    <span className="inline-flex shrink-0 items-center rounded-full bg-navy-700 px-2.5 py-0.5 text-xs font-semibold text-white">
      복습 완료
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center rounded-full border border-navy-300 bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">
      복습 전
    </span>
  );
}

export function Spinner({ label = '불러오는 중…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-navy-700">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-navy-200 border-t-navy-700" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ErrorBox({
  message,
  onRetry,
  children,
}: {
  message: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p className="break-words">{message}</p>
      {(onRetry || children) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {onRetry && (
            <button type="button" onClick={onRetry} className={btnSecondary}>
              다시 시도
            </button>
          )}
          {children}
        </div>
      )}
    </div>
  );
}
