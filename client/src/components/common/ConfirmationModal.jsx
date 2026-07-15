import React from 'react';
import { AlertTriangle, HelpCircle, X } from 'lucide-react';

const ConfirmationModal = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  type = 'danger'
}) => {
  if (!isOpen) return null;

  const isDanger = type === 'danger';
  const Icon = isDanger ? AlertTriangle : HelpCircle;

  return (
    <div className="fixed inset-0 bg-[#020204]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div 
        className={`w-full max-w-sm rounded-xl overflow-hidden shadow-[0_15px_50px_rgba(0,0,0,0.85)] border animate-scale-in
          ${isDanger ? 'bg-[#0c0d12] border-rose-500/20' : 'bg-[#0c0d12] border-[#222436]'}
        `}
      >
        <div className="p-6 space-y-4">
          {/* Header Icon & Close Button */}
          <div className="flex items-center justify-between">
            <div 
              className={`p-2.5 rounded-lg border w-fit
                ${isDanger 
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/25 shadow-[0_0_12px_rgba(244,63,94,0.15)]' 
                  : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_12px_rgba(99,102,241,0.15)]'}
              `}
            >
              <Icon className="w-5 h-5" />
            </div>
            <button 
              onClick={onCancel}
              className="text-zinc-500 hover:text-zinc-300 p-1 hover:bg-[#1a1c2a]/80 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Details */}
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-zinc-100 tracking-tight">{title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-medium">
              {message}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center space-x-3 pt-2 text-xs font-bold">
            <button
              onClick={onCancel}
              className="flex-1 bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-zinc-200 py-2.5 rounded-lg transition duration-200"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 text-white py-2.5 rounded-lg transition duration-200 hover:-translate-y-[0.5px] hover:shadow-lg
                ${isDanger 
                  ? 'bg-rose-600 hover:bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.15)]' 
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.15)]'}
              `}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
