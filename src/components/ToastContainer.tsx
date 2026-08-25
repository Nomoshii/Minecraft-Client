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
            className="pointer-events-auto flex items-start justify-between gap-3 p-3.5 rounded-[18px] glass-modal shadow-2xl animate-in slide-in-from-bottom-2 fade-in duration-200"
          >
            <div className="flex items-start gap-2.5">
              {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-[#6bdb84] mt-0.5 flex-shrink-0" />}
              {toast.type === 'info' && <Info className="h-4 w-4 text-[#ff7a3d] mt-0.5 flex-shrink-0" />}
              {toast.type === 'warning' && <AlertCircle className="h-4 w-4 text-[#ffb648] mt-0.5 flex-shrink-0" />}
              {toast.type === 'error' && <XCircle className="h-4 w-4 text-[#ff5757] mt-0.5 flex-shrink-0" />}

              <div>
                <h4 className="text-xs font-bold text-[#fff3e8] font-sans-ui">{toast.title}</h4>
                <p className="text-[11px] text-[#cda3ae] mt-0.5 leading-tight">{toast.message}</p>
              </div>
            </div>

            <button
              onClick={() => onDismiss(toast.id)}
              className="text-[#8a6577] hover:text-[#fff3e8] transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
