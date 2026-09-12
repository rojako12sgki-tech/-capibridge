import type { ReactNode } from "react";

interface ToastProps {
  children: ReactNode;
  onClose: () => void;
}

export function Toast({ children, onClose }: ToastProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="glass-panel rounded-xl border border-slate-800 bg-slate-950/90 px-4 py-3 text-sm text-slate-200">
        <div className="flex items-start gap-3">
          <div className="flex-1">{children}</div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200"
            aria-label="Close"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
