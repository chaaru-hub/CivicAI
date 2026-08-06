import React from 'react';

interface WorkProgressBarProps {
  progress: number;
  showLabel?: boolean;
  showButtons?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onChange?: (newProgress: number) => void;
}

export const WorkProgressBar: React.FC<WorkProgressBarProps> = ({
  progress,
  showLabel = true,
  showButtons = false,
  size = 'md',
  className = '',
  onChange
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round(progress)));

  // Determine color based on progress tier
  let barColor = 'from-blue-600 to-indigo-500';
  let textColor = 'text-blue-600 dark:text-blue-400';
  let badgeBg = 'bg-blue-500/10 border-blue-500/20';

  if (percentage === 100) {
    barColor = 'from-emerald-500 to-teal-400';
    textColor = 'text-emerald-600 dark:text-emerald-400';
    badgeBg = 'bg-emerald-500/10 border-emerald-500/20';
  } else if (percentage >= 70) {
    barColor = 'from-amber-500 to-emerald-500';
    textColor = 'text-amber-600 dark:text-amber-400';
    badgeBg = 'bg-amber-500/10 border-amber-500/20';
  } else if (percentage >= 40) {
    barColor = 'from-blue-500 to-teal-400';
    textColor = 'text-teal-600 dark:text-teal-400';
    badgeBg = 'bg-teal-500/10 border-teal-500/20';
  }

  const heightClass = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';

  return (
    <div className={`w-full space-y-1 ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
            Work Progress
          </span>
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border ${textColor} ${badgeBg}`}>
            {percentage}% Done
          </span>
        </div>
      )}
      <div
        className={`w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ${heightClass} relative border border-slate-200/50 dark:border-slate-800`}
      >
        <div
          className={`h-full bg-gradient-to-r ${barColor} transition-all duration-500 ease-out rounded-full shadow-sm`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {showButtons && onChange && (
        <div className="flex items-center gap-1 mt-1">
          {[20, 40, 60, 80, 100].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => onChange(step)}
              className={`px-1.5 py-0.5 text-[9px] font-extrabold rounded transition-all ${
                percentage === step
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {step}%
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
