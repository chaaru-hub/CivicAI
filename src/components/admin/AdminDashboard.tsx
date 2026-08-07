import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateTime, getIssueProgress } from '../../utils/dateUtils';
import { checkDuplicateLocation } from '../../utils/duplicateDetector';
import { WorkProgressBar } from '../common/WorkProgressBar';
import { GISMap } from '../common/GISMap';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Building,
  TrendingUp,
  ShieldCheck,
  Zap,
  Users,
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const { issues, emergencyAlerts, departments, setPortalView } = useApp();

  const totalComplaints = issues.length;
  const resolvedComplaints = issues.filter((i) => i.status === 'resolved').length;
  const resolvedSlaRate = totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : '100.0';
  const criticalCount = emergencyAlerts.filter((e) => e.dispatchStatus !== 'contained').length;

  const avgSlaHours = (
    issues.reduce((acc, i) => acc + (i.aiDetection?.estimatedResolutionHours || 6), 0) / Math.max(1, issues.length)
  ).toFixed(1);

  const avgAiScore = (
    issues.reduce((acc, i) => acc + (i.verificationScore || i.aiDetection?.confidenceScore || 96), 0) / Math.max(1, issues.length)
  ).toFixed(1);

  const deptChartData = departments.map((d) => {
    const deptIssues = issues.filter(
      (i) =>
        i.department.toLowerCase().includes(d.name.toLowerCase()) ||
        d.name.toLowerCase().includes(i.department.toLowerCase())
    );
    const resolved = deptIssues.filter((i) => i.status === 'resolved').length;
    const pending = deptIssues.filter((i) => i.status !== 'resolved').length;

    return {
      name: d.name.split(' ')[0],
      Resolved: resolved,
      Pending: pending
    };
  });

  const COLORS = ['#2563eb', '#166534', '#0284c7', '#eab308', '#dc2626'];

  return (
    <div className="space-y-6">
      {/* Emergency Alert Banner */}
      {criticalCount > 0 && (
        <div
          onClick={() => setPortalView('admin_emergency')}
          className="p-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-xl shadow-red-500/20 flex items-center justify-between cursor-pointer hover:opacity-95 transition-opacity"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md animate-pulse">
              <AlertTriangle className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <p className="font-extrabold text-sm uppercase tracking-wide">
                CRITICAL SOS HAZARD ALERTS ({criticalCount} ACTIVE)
              </p>
              <p className="text-xs text-red-100 mt-0.5">
                Uncovered manholes & live high-voltage electrical wires require immediate team dispatch.
              </p>
            </div>
          </div>
          <button className="px-4 py-2 bg-white text-red-700 rounded-xl font-bold text-xs shadow-md shrink-0 flex items-center gap-1">
            <span>Dispatch Center</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Total Complaints</span>
            <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{totalComplaints}</p>
          <p className="text-[10px] text-emerald-500 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Live System Telemetry
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Resolved SLA</span>
            <div className="p-2 bg-teal-500/10 text-teal-500 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{resolvedSlaRate}%</p>
          <p className="text-[10px] text-teal-500 font-semibold mt-1">{resolvedComplaints} Issues Closed</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Avg Resolution SLA</span>
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{avgSlaHours} Hours</p>
          <p className="text-[10px] text-amber-500 font-semibold mt-1">Calculated from Active SLA</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">AI Accuracy Rating</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{avgAiScore}%</p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Resolution Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Department Performance & Workload</h3>
            <span className="text-xs text-slate-400">Live Telemetry</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#334155', color: '#fff' }} />
                <Bar dataKey="Resolved" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Pending" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Complaint Stream Summary */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Live Complaint Feed</h3>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <button onClick={() => setPortalView('admin_complaints')} className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline">
              View All
            </button>
          </div>

          <div className="space-y-3">
            {issues.slice(0, 4).map((issue) => (
              <div key={issue.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono font-bold text-blue-500">{issue.id}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                    issue.severity === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                  }`}>
                    {issue.priority}
                  </span>
                </div>
                <p className="font-bold text-slate-900 dark:text-white line-clamp-1">{issue.title}</p>
                {(() => {
                  const dupInfo = checkDuplicateLocation(issue, issues);
                  if (!dupInfo.isDuplicate) return null;
                  return (
                    <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/15 text-amber-500 border border-amber-500/40 rounded text-[9px] font-extrabold shadow-sm animate-pulse">
                      <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                      <span>⚠️ CAUTION: DUPLICATE ({dupInfo.duplicateCount}x reported)</span>
                    </div>
                  );
                })()}
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>{issue.ward}</span>
                  <span className="flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                    <Clock className="w-3 h-3 text-blue-500" />
                    {formatDateTime(issue.createdAt)}
                  </span>
                </div>
                <div className="mt-2">
                  <WorkProgressBar progress={getIssueProgress(issue)} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live GIS Ward Map Telemetry Center */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 font-bold">🗺️</span>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Live Ward GIS Command Map</h3>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20">
                LIVE GPS TELEMETRY
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Real-time spatial visualization of municipal hazard markers, field crew locations, and ward SLA density.
            </p>
          </div>
          <button
            onClick={() => setPortalView('admin_map')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center gap-1.5 transition-all shrink-0"
          >
            <span>Fullscreen GIS Map</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <GISMap />
      </div>
    </div>
  );
};
