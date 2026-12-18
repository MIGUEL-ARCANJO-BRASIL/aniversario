import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const tone = toast.tone ?? 'success';
  const Icon =
    tone === 'error' ? AlertCircle : tone === 'info' ? Info : CheckCircle2;

  const toneClasses =
    tone === 'error'
      ? 'bg-[#7F1D1D] text-white border-[#991B1B]'
      : tone === 'info'
        ? 'bg-[#1F2937] text-white border-[#374151]'
        : 'bg-[#1F2937] text-white border-white/10';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast fixed bottom-5 left-1/2 z-[100] flex max-w-[92vw] items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl ${toneClasses}`}
    >
      <Icon className="h-4 w-4 shrink-0 text-emerald-300" style={tone === 'error' ? { color: '#FCA5A5' } : tone === 'info' ? { color: '#93C5FD' } : undefined} />
      <span className="truncate">{toast.text}</span>
    </div>
  );
}
