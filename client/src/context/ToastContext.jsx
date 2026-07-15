import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          let borderTheme = 'border-indigo-500/20 text-indigo-400 shadow-[0_8px_30px_rgba(99,102,241,0.08)]';
          let Icon = Info;
          let iconColor = 'text-indigo-400';

          if (toast.type === 'success') {
            borderTheme = 'border-emerald-500/20 text-emerald-400 shadow-[0_8px_30px_rgba(16,185,129,0.08)]';
            Icon = CheckCircle;
            iconColor = 'text-emerald-400';
          } else if (toast.type === 'error') {
            borderTheme = 'border-rose-500/20 text-rose-400 shadow-[0_8px_30px_rgba(244,63,94,0.08)]';
            Icon = AlertCircle;
            iconColor = 'text-rose-400';
          } else if (toast.type === 'warning') {
            borderTheme = 'border-amber-500/20 text-amber-400 shadow-[0_8px_30px_rgba(245,158,11,0.08)]';
            Icon = AlertTriangle;
            iconColor = 'text-amber-400';
          }

          return (
            <div
              key={toast.id}
              className={`flex items-start justify-between p-3.5 bg-[#0e1017]/90 backdrop-blur-md border rounded-xl pointer-events-auto transition-all duration-300 animate-slide-up hover:shadow-xl hover:border-zinc-700/40 ${borderTheme}`}
            >
              <div className="flex items-start space-x-3 pr-2">
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
                <span className="text-xs font-semibold leading-relaxed text-zinc-200">{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-zinc-500 hover:text-zinc-300 transition shrink-0 p-0.5 rounded-lg hover:bg-zinc-800/40"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
