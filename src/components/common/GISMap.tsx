import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CivicIssue, IssueCategory } from '../../types';
import { formatDateTime, getIssueProgress } from '../../utils/dateUtils';
import { WorkProgressBar } from '../common/WorkProgressBar';
import {
  MapPin,
  Layers,
  Filter,
  Flame,
  Satellite,
  Search,
  CheckCircle2,
  AlertTriangle,
  X,
  UserCheck,
  ChevronRight,
  Clock
} from 'lucide-react';

export const GISMap: React.FC = () => {
  const { issues, upvoteIssue, updateIssueStatus } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeLayer, setActiveLayer] = useState<'standard' | 'heatmap' | 'satellite'>('standard');
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(issues[0] || null);

  const filteredIssues = issues.filter((i) => selectedCategory === 'all' || i.category === selectedCategory);

  return (
    <div className="space-y-4">
      {/* GIS Map Controls & Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5 mr-2">
            <Filter className="w-3.5 h-3.5" /> Filter Category:
          </span>
          {[
            { id: 'all', label: 'All Issues' },
            { id: 'pothole', label: 'Potholes' },
            { id: 'garbage', label: 'Waste' },
            { id: 'water_leak', label: 'Water Leaks' },
            { id: 'manhole', label: 'Manholes' },
            { id: 'streetlight', label: 'Lighting' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* GIS Layer Toggles */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            onClick={() => setActiveLayer('standard')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeLayer === 'standard' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" /> GIS Pins
          </button>
          <button
            onClick={() => setActiveLayer('heatmap')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeLayer === 'heatmap' ? 'bg-white dark:bg-slate-900 text-amber-500 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Heatmap
          </button>
          <button
            onClick={() => setActiveLayer('satellite')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeLayer === 'satellite' ? 'bg-white dark:bg-slate-900 text-teal-400 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Satellite className="w-3.5 h-3.5" /> Satellite
          </button>
        </div>
      </div>

      {/* GIS Interactive Spatial Canvas Container */}
      <div className="relative h-[550px] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950 flex">
        {/* Vector Map Background Simulation */}
        <div className="absolute inset-0 bg-[#0f172a] opacity-90">
          <svg className="w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            {/* Simulated Road Arterials */}
            <path d="M 0 150 Q 400 120 1000 200" stroke="#3b82f6" strokeWidth="8" fill="none" opacity="0.6" />
            <path d="M 300 0 Q 350 300 400 600" stroke="#0ea5e9" strokeWidth="6" fill="none" opacity="0.6" />
            <path d="M 100 450 Q 500 350 900 400" stroke="#f59e0b" strokeWidth="6" fill="none" opacity="0.4" />
          </svg>
        </div>

        {/* Heatmap Density Layer Simulation */}
        {activeLayer === 'heatmap' && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full bg-red-500/30 blur-3xl" />
            <div className="absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-amber-500/30 blur-3xl" />
          </div>
        )}

        {/* Interactive GIS Issue Pins */}
        <div className="absolute inset-0 p-8">
          {filteredIssues.map((issue, idx) => {
            const posX = 15 + ((idx * 17 + issue.upvotes * 3) % 70);
            const posY = 15 + ((idx * 23 + issue.createdAt.length * 5) % 65);

            const isCritical = issue.severity === 'critical';

            return (
              <div
                key={issue.id}
                style={{ left: `${posX}%`, top: `${posY}%` }}
                onClick={() => setSelectedIssue(issue)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20 transition-all ${
                  selectedIssue?.id === issue.id ? 'scale-125 z-30' : 'hover:scale-110'
                }`}
              >
                <div
                  className={`p-2 rounded-2xl shadow-xl flex items-center gap-1.5 border backdrop-blur-md transition-all ${
                    isCritical
                      ? 'bg-red-600 text-white border-red-400 animate-bounce'
                      : issue.status === 'resolved'
                      ? 'bg-emerald-600 text-white border-emerald-400'
                      : 'bg-blue-600 text-white border-blue-400'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold hidden sm:inline">{issue.category.toUpperCase()}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Issue Inspection Drawer Overlay */}
        {selectedIssue && (
          <div className="absolute right-4 top-4 bottom-4 w-80 sm:w-96 bg-slate-900/95 text-white rounded-2xl border border-slate-800 shadow-2xl p-5 z-30 overflow-y-auto backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-400">
                  {selectedIssue.id}
                </span>
                <span className="text-xs text-slate-400 font-bold">{selectedIssue.ward}</span>
              </div>
              <button onClick={() => setSelectedIssue(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-36 rounded-xl overflow-hidden border border-slate-800">
              <img src={selectedIssue.photoUrl} alt={selectedIssue.title} className="w-full h-full object-cover" />
            </div>

            <div>
              <h3 className="font-bold text-sm text-white leading-snug">{selectedIssue.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{selectedIssue.address}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                <p className="text-[10px] text-slate-400">Severity</p>
                <p className="font-bold text-amber-400 uppercase">{selectedIssue.severity}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                <p className="text-[10px] text-slate-400">Verification</p>
                <p className="font-bold text-teal-400">{selectedIssue.verificationScore || 100}%</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700 text-xs flex items-center justify-between">
              <span className="text-slate-400">Date & Time Submitted:</span>
              <span className="font-semibold text-blue-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatDateTime(selectedIssue.createdAt)}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700">
              <WorkProgressBar progress={getIssueProgress(selectedIssue)} size="md" />
            </div>

            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700 text-xs space-y-1">
              <p className="font-bold text-slate-300">Department</p>
              <p className="text-blue-400 font-semibold">{selectedIssue.department}</p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => upvoteIssue(selectedIssue.id)}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all"
              >
                Upvote ({selectedIssue.upvotes})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
