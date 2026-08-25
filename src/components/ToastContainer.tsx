import React from 'react';
import { CheckCircle2, AlertCircle, Info, XCircle, X } from 'lucide-react';
import type { ToastMessage } from '../types/launcher';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#12151b] border border-white/[0.12] shadow-2xl glass-modal animate-in slide-in-from-bottom-2 fade-in duration-200"
          >
            <div className="flex items-start gap-2.5">
              {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-[#00d2b4] mt-0.5 flex-shrink-0" />}
              {toast.type === 'info' && <Info className="h-4 w-4 text-[#3b9eff] mt-0.5 flex-shrink-0" />}
              {toast.type === 'warning' && <AlertCircle className="h-4 w-4 text-[#f59e0b] mt-0.5 flex-shrink-0" />}
              {toast.type === 'error' && <XCircle className="h-4 w-4 text-[#ef4444] mt-0.5 flex-shrink-0" />}

              <div>
                <h4 className="text-xs font-bold text-white">{toast.title}</h4>
                <p className="text-[11px] text-[#9aa4b5] mt-0.5 leading-tight">{toast.message}</p>
              </div>
            </div>

            <button
              onClick={() => onDismiss(toast.id)}
              className="text-[#5e687a] hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
