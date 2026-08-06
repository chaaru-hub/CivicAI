import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-blue-400 shrink-0" />
  };

  const bgStyles = {
    success: 'bg-slate-900/90 text-white border-emerald-500/40 shadow-emerald-500/10',
    error: 'bg-slate-900/90 text-white border-red-500/40 shadow-red-500/10',
    warning: 'bg-slate-900/90 text-white border-amber-500/40 shadow-amber-500/10',
    info: 'bg-slate-900/90 text-white border-blue-500/40 shadow-blue-500/10'
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-md max-w-md ${bgStyles[toast.type]}`}>
        {icons[toast.type]}
        <p className="text-xs font-semibold leading-relaxed">{toast.message}</p>
      </div>
    </div>
  );
};
