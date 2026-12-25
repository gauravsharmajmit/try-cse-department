import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface NoticeMessage {
  type: 'success' | 'error' | 'info';
  text: string;
}

interface NoticeBannerProps {
  notice: NoticeMessage | null;
  onDismiss?: () => void;
}

export function NoticeBanner({ notice, onDismiss }: NoticeBannerProps) {
  if (!notice) return null;

  const styles =
    notice.type === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
      : notice.type === 'error'
        ? 'border-red-200 bg-red-50 text-red-950'
        : 'border-[#0B1F3A]/15 bg-[#F8F9FB] text-[#0B1F3A]';

  const Icon =
    notice.type === 'success' ? CheckCircle2 : notice.type === 'error' ? AlertCircle : Info;

  const label =
    notice.type === 'success' ? 'Success' : notice.type === 'error' ? 'Error' : 'Notice';

  return (
    <div
      role={notice.type === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${styles}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold">{label}: </span>
          {notice.text}
        </p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
