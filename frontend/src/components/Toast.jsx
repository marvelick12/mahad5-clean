import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

let toastTimeout = null;

export default function Toast() {
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' | 'info' }

  useEffect(() => {
    // Expose global showToast function
    window.showToast = (message, type = 'success') => {
      if (toastTimeout) clearTimeout(toastTimeout);
      setToast({ message, type });
      toastTimeout = setTimeout(() => {
        setToast(null);
      }, 3500);
    };

    return () => {
      if (toastTimeout) clearTimeout(toastTimeout);
      delete window.showToast;
    };
  }, []);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full mx-auto px-4 sm:px-0 animate-slideUp">
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl shadow-xl border-2 backdrop-blur-md transition-all ${
          isSuccess
            ? 'bg-slate-900/95 text-white border-emerald-500 shadow-emerald-950/40'
            : isError
            ? 'bg-slate-900/95 text-white border-rose-500 shadow-rose-950/40'
            : 'bg-slate-900/95 text-white border-amber-500 shadow-amber-950/40'
        }`}
      >
        <div className="shrink-0 mt-0.5">
          {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          {isError && <AlertCircle className="w-5 h-5 text-rose-400" />}
          {!isSuccess && !isError && <Info className="w-5 h-5 text-amber-400" />}
        </div>

        <div className="flex-1 text-xs font-semibold leading-relaxed">
          {toast.message}
        </div>

        <button
          onClick={() => setToast(null)}
          className="shrink-0 text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          title="Tutup"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
