import { CheckCircle2, Info } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const isSuccess = toast.variant === 'success';

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex justify-center sm:left-auto sm:justify-end"
      role="status"
      aria-live="polite"
    >
      <div
        key={toast.id}
        className="animate-toast pointer-events-auto flex items-center gap-2.5 rounded-xl bg-[#0A2540] px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-[#0A2540]/25 ring-1 ring-white/10 sm:text-[13px]"
      >
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        ) : (
          <Info className="h-4 w-4 shrink-0 text-blue-300" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
