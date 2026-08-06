import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Settings, Cpu, Sparkles, Sliders, ShieldCheck } from 'lucide-react';

export const AISettings: React.FC = () => {
  const { showToast } = useApp();
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [duplicateRadius, setDuplicateRadius] = useState(500);

  const handleSave = () => {
    showToast('CivicAI Neural Engine parameters saved successfully!', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">AI Neural Engine & Threshold Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure computer vision confidence thresholds, spatial duplicate detection radius, and auto-dispatch rules.
        </p>
      </div>

      <div className="max-w-2xl p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <Cpu className="w-6 h-6 text-teal-400" />
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Neural Model Version: CivicAI Vision v4.2</h3>
            <p className="text-[10px] text-slate-400">Trained on 450,000+ Municipal Infrastructure Anomaly Images</p>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-slate-700 dark:text-slate-300">Minimum Vision Confidence Threshold ({confidenceThreshold}%)</label>
              <span className="text-blue-500 font-bold">{confidenceThreshold}%</span>
            </div>
            <input
              type="range"
              min="60"
              max="98"
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-slate-400 mt-1">Reports below this threshold require manual officer audit.</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-slate-700 dark:text-slate-300">GIS Duplicate Detection Radius ({duplicateRadius} meters)</label>
              <span className="text-blue-500 font-bold">{duplicateRadius}m</span>
            </div>
            <input
              type="range"
              min="100"
              max="1500"
              step="100"
              value={duplicateRadius}
              onChange={(e) => setDuplicateRadius(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-slate-400 mt-1">Auto-merges duplicate complaint submissions within radius.</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
        >
          Save Engine Configuration
        </button>
      </div>
    </div>
  );
};
