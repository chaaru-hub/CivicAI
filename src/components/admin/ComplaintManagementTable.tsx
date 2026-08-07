import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CivicIssue, IssueStatus, PriorityLevel } from '../../types';
import { MOCK_OFFICERS } from '../../mockData/initialData';
import { formatDateTime, getIssueProgress } from '../../utils/dateUtils';
import { checkDuplicateLocation } from '../../utils/duplicateDetector';
import { WorkProgressBar } from '../common/WorkProgressBar';
import { GISMap } from '../common/GISMap';
import {
  Search,
  Filter,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Layers,
  ArrowUpDown,
  Clock,
  Eye,
  FileText,
  MapPin,
  User,
  ShieldAlert,
  Map,
  EyeOff,
  MessageSquare,
  Send,
  Trash2
} from 'lucide-react';

export const ComplaintManagementTable: React.FC = () => {
  const { issues, updateIssueStatus, updateIssueProgress, assignOfficer, showToast, addComment, officers } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'map'>('table');
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [adminCommentText, setAdminCommentText] = useState('');
  const [selectedOfficerId, setSelectedOfficerId] = useState('');

  const filteredIssues = issues.filter((i) => {
    const matchesSearch =
      i.id.toLowerCase().includes(search.toLowerCase()) ||
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.address.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || i.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-4">
      {/* Header & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Complaints Management Engine</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-extrabold rounded-full border border-emerald-500/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>LIVE UPDATING</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time municipal complaints feed, officer assignment, and live status tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search Complaint ID, title, ward..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none w-64"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="P1">P1 - Emergency</option>
            <option value="P2">P2 - High</option>
            <option value="P3">P3 - Medium</option>
          </select>

          {/* View Mode Switcher: Table vs GIS Map */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Table Feed</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'map'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Live GIS Map</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-500" />
              <span>Complaints Spatial GIS Map View</span>
            </h3>
            <span className="text-xs font-semibold text-slate-400">Showing {filteredIssues.length} Complaints</span>
          </div>
          <GISMap />
        </div>
      ) : (
        /* Enterprise Data Table */
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto max-h-[calc(100vh-14rem)] overflow-y-auto pr-1">
            <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="p-3.5">Complaint ID</th>
                <th className="p-3.5">Submitted Date & Time</th>
                <th className="p-3.5">Issue Hazard</th>
                <th className="p-3.5">Priority</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 w-36">Work Progress</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredIssues.map((issue) => (
                <tr key={issue.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">{issue.id}</td>
                  <td className="p-3.5 font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="text-[11px] font-semibold">{formatDateTime(issue.createdAt)}</span>
                    </div>
                  </td>
                  <td className="p-3.5 cursor-pointer group" onClick={() => setSelectedIssue(issue)}>
                    <div className="flex items-center gap-3">
                      <img src={issue.photoUrl} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700 group-hover:scale-105 transition-transform" />
                      <div className="min-w-0 max-w-[220px]">
                        <p className="font-bold text-slate-900 dark:text-white text-xs truncate group-hover:text-blue-500 transition-colors" title={issue.title}>
                          {issue.title}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate" title={`${issue.ward} • ${issue.address}`}>
                          {issue.ward} • {issue.address}
                        </p>
                        {(() => {
                          const dupInfo = checkDuplicateLocation(issue, issues);
                          if (!dupInfo.isDuplicate) return null;
                          return (
                            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/15 text-amber-500 border border-amber-500/40 rounded text-[9px] font-extrabold shadow-sm animate-pulse">
                              <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                              <span>⚠️ CAUTION: DUPLICATE ({dupInfo.duplicateCount}x reported at location)</span>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${issue.priority === 'P1'
                        ? 'bg-red-500/20 text-red-500 border border-red-500/30'
                        : issue.priority === 'P2'
                          ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-500 border border-blue-500/30'
                        }`}
                    >
                      {issue.priority}
                    </span>
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-extrabold uppercase rounded-lg ${issue.status === 'resolved'
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : issue.status === 'in_progress'
                          ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-blue-500/10 text-blue-500'
                        }`}
                    >
                      {issue.status}
                    </span>
                  </td>
                  <td className="p-3.5 w-36">
                    <WorkProgressBar
                      progress={getIssueProgress(issue)}
                      showButtons={false}
                    />
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedIssue(issue)}
                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-extrabold flex items-center gap-1 shadow-sm transition-all"
                        title="View In-Detail Problem Specification"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>

                      <button
                        onClick={() => updateIssueStatus(issue.id, 'resolved', 'Verified & Closed by Gov Admin')}
                        className="p-1.5 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-lg transition-colors"
                        title="Mark Resolved"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* In-Detail Complaint Inspection Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Top Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {selectedIssue.id}
                </span>
                <span className="text-xs font-bold text-slate-400">• {selectedIssue.ward}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                    selectedIssue.priority === 'P1'
                      ? 'bg-red-500/20 text-red-500 border border-red-500/30'
                      : selectedIssue.priority === 'P2'
                      ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                      : 'bg-blue-500/20 text-blue-500 border border-blue-500/30'
                  }`}
                >
                  {selectedIssue.priority} Priority
                </span>
                <span
                  className={`px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-lg ${
                    selectedIssue.status === 'resolved'
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : selectedIssue.status === 'in_progress'
                      ? 'bg-amber-500/10 text-amber-500'
                      : 'bg-blue-500/10 text-blue-500'
                  }`}
                >
                  {selectedIssue.status.replace('_', ' ')}
                </span>
              </div>
              <button
                onClick={() => setSelectedIssue(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center font-bold text-sm transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Caution Banner for Duplicate Complaints at Same Location */}
            {(() => {
              const dupInfo = checkDuplicateLocation(selectedIssue, issues);
              if (!dupInfo.isDuplicate) return null;
              return (
                <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 flex items-start gap-3 text-amber-600 dark:text-amber-400 shadow-lg animate-pulse">
                  <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold text-xs uppercase tracking-wider flex items-center gap-2">
                      <span>⚠️ CAUTION: DUPLICATE COMPLAINT AT SAME LOCATION</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 text-[10px] font-mono font-bold">
                        {dupInfo.duplicateCount} Reports Filed
                      </span>
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-300 mt-1 leading-relaxed">
                      {dupInfo.reason || `Multiple complaints received for the exact same ${selectedIssue.category.toUpperCase()} hazard in ${selectedIssue.ward || selectedIssue.address}.`} High priority municipal action required!
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Reporter Meta & Submission Timestamp Bar */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <img
                  src={selectedIssue.citizenAvatar}
                  alt={selectedIssue.citizenName}
                  className="w-7 h-7 rounded-full object-cover ring-2 ring-blue-500/40"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-slate-900 dark:text-white leading-none">{selectedIssue.citizenName}</p>
                    {(selectedIssue.isAnonymous || selectedIssue.citizenName === 'Anonymous Citizen') && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-teal-500/10 text-teal-500 border border-teal-500/20 flex items-center gap-1">
                        <EyeOff className="w-3 h-3" /> Anonymous
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {selectedIssue.isAnonymous || selectedIssue.citizenName === 'Anonymous Citizen'
                      ? 'Anonymous Citizen Reporter'
                      : 'Citizen Reporter'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-semibold bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>Submitted: <strong className="text-slate-900 dark:text-white">{formatDateTime(selectedIssue.createdAt)}</strong></span>
              </div>
            </div>

            {/* Photo Proof & AI Vision Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-56 rounded-2xl bg-slate-900 overflow-hidden relative border border-slate-200 dark:border-slate-800 shadow-sm">
                <img src={selectedIssue.photoUrl} alt={selectedIssue.title} className="w-full h-full object-cover" />
                {selectedIssue.aiDetection && (
                  <div className="absolute inset-4 border-2 border-dashed border-teal-400 rounded-xl flex flex-col items-center justify-center p-2 bg-slate-950/30 backdrop-blur-[2px]">
                    <span className="bg-teal-500 text-slate-950 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {selectedIssue.aiDetection.detectedIssue} ({selectedIssue.aiDetection.confidenceScore}%)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs flex flex-col justify-between">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Responsible Department</p>
                  <p className="font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">{selectedIssue.department}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Est. Repair Cost</p>
                    <p className="font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      ₹{selectedIssue.aiDetection?.estimatedCost || 2800}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Target SLA</p>
                    <p className="font-extrabold text-amber-500 mt-0.5">
                      {selectedIssue.aiDetection?.estimatedResolutionHours || 24} Hours
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">AI Verification Score</p>
                  <p className="font-extrabold text-teal-400 mt-0.5">{selectedIssue.verificationScore || 100}% AI Verified</p>
                </div>
              </div>
            </div>

            {/* Risk Alert Banner if Present */}
            {selectedIssue.aiDetection?.riskAlert && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <p><strong>AI Risk Advisory:</strong> {selectedIssue.aiDetection.riskAlert}</p>
              </div>
            )}

            {/* Detailed Problem Narrative & GIS Location */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Complaint Title</h4>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 leading-snug">{selectedIssue.title}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">In-Detail Problem Description</h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed whitespace-pre-wrap bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  {selectedIssue.description || 'Detailed narrative submitted by resident.'}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{selectedIssue.address}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400 font-semibold bg-slate-200/60 dark:bg-slate-700 px-2 py-0.5 rounded">
                  GIS: {selectedIssue.lat.toFixed(4)}, {selectedIssue.lng.toFixed(4)}
                </span>
              </div>
            </div>

            {/* Resolution Progress SLA Timeline (Interactive Admin Stage Selection) */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>Resolution Progress SLA Timeline</span>
                </p>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                  Select stage when work is done
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5 relative pt-1">
                {[
                  { key: 'submitted', label: 'Submitted', desc: 'Report filed', progress: 20 },
                  { key: 'verified', label: 'Verified', desc: 'Civic registry verified', progress: 40 },
                  { key: 'assigned', label: 'Assigned', desc: 'Assigned to Ward Engineer', progress: 60 },
                  { key: 'in_progress', label: 'In Progress', desc: 'Field crew dispatched', progress: 80 },
                  { key: 'resolved', label: 'Resolved', desc: 'Verified resolution', progress: 100 }
                ].map((step, idx) => {
                  const currentIdx =
                    selectedIssue.status === 'resolved'
                      ? 4
                      : selectedIssue.status === 'in_progress'
                      ? 3
                      : selectedIssue.status === 'assigned' || selectedIssue.assignedOfficer
                      ? 2
                      : selectedIssue.status === 'verified'
                      ? 1
                      : 0;

                  const isPassed = idx <= currentIdx;
                  const isCurrent = idx === currentIdx;

                  return (
                    <button
                      key={step.key}
                      type="button"
                      onClick={() => {
                        updateIssueStatus(selectedIssue.id, step.key as IssueStatus, `Stage updated to ${step.label} by Administrator`);
                        updateIssueProgress(selectedIssue.id, step.progress);
                        showToast(`Complaint stage updated to "${step.label}" (${step.progress}% complete)`, 'success');
                      }}
                      className={`flex flex-col items-center text-center p-2 rounded-xl transition-all cursor-pointer border ${
                        isCurrent
                          ? 'bg-blue-600 text-white border-blue-400 shadow-md ring-2 ring-blue-400/40 scale-105'
                          : isPassed
                          ? 'bg-emerald-500/10 text-slate-900 dark:text-white border-emerald-500/30 hover:bg-emerald-500/20'
                          : 'bg-white dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                      title={`Click to update stage to ${step.label}`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all mb-1 ${
                          isCurrent
                            ? 'bg-white text-blue-600 shadow'
                            : isPassed
                            ? 'bg-emerald-500 text-white shadow'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                        }`}
                      >
                        {isPassed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <p className="text-[11px] font-bold truncate max-w-full">
                        {step.label}
                      </p>
                      <p className={`text-[9px] hidden sm:block truncate max-w-full ${isCurrent ? 'text-blue-100' : 'text-slate-400'}`}>
                        {step.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Officer Assignment & Interactive Progress */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Assigned Municipal Engineer</p>
                {selectedIssue.assignedOfficer ? (
                  <div className="flex items-center justify-between gap-2.5 pt-1">
                    <div className="flex items-center gap-2.5">
                      <img src={selectedIssue.assignedOfficer.avatar} alt="" className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500" />
                      <div>
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white">{selectedIssue.assignedOfficer.name}</p>
                        <p className="text-[10px] text-blue-500 font-semibold">{selectedIssue.assignedOfficer.department}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => showToast(`Officer ${selectedIssue.assignedOfficer?.name} assignment verified & applied!`, 'success')}
                      className="px-3 py-1.5 bg-blue-600/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white border border-blue-500/20 rounded-xl text-xs font-extrabold transition-all"
                    >
                      Applied ✓
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedOfficerId}
                      onChange={(e) => {
                        setSelectedOfficerId(e.target.value);
                        assignOfficer(selectedIssue.id, e.target.value);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="">+ Select & Assign Ward Officer</option>
                      {(officers || MOCK_OFFICERS).map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name} ({o.department})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedOfficerId) {
                          assignOfficer(selectedIssue.id, selectedOfficerId);
                        }
                        showToast(`Officer assignment applied for ${selectedIssue.id}!`, 'success');
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-extrabold shadow-md shrink-0 transition-all hover:scale-[1.02]"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                <WorkProgressBar
                  progress={getIssueProgress(selectedIssue)}
                  onChange={(val) => updateIssueProgress(selectedIssue.id, val)}
                  size="md"
                />
              </div>
            </div>

            {/* Public & Officer Comments Live Chat */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-3">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                <span>Public & Officer Comments ({selectedIssue.comments ? selectedIssue.comments.length : 0})</span>
              </h4>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {selectedIssue.comments && selectedIssue.comments.length > 0 ? (
                  selectedIssue.comments.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-900 dark:text-white">{c.authorName}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{c.timestamp}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{c.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    No comments posted yet. Start the conversation with the resident/engineer below.
                  </p>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!adminCommentText.trim() || !selectedIssue) return;
                  addComment(selectedIssue.id, adminCommentText);
                  setAdminCommentText('');
                  showToast('Comment sent successfully!', 'success');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Add an official comment or update for the officer..."
                  value={adminCommentText}
                  onChange={(e) => setAdminCommentText(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 shadow-md transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  showToast(`All updates & SLA stage applied for ${selectedIssue.id}!`, 'success');
                  setSelectedIssue(null);
                }}
                className="py-3 px-5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02]"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Apply Changes</span>
              </button>

              <button
                onClick={() => {
                  updateIssueStatus(selectedIssue.id, 'resolved', 'Verified & Closed by Gov Admin');
                  setSelectedIssue(null);
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center justify-center gap-1.5 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Resolved & Close</span>
              </button>

              <button
                onClick={() => {
                  showToast(`AI Vision Audit approved for ${selectedIssue.id}`, 'success');
                  setSelectedIssue(null);
                }}
                className="py-3 px-4 bg-teal-600/10 text-teal-500 hover:bg-teal-600 hover:text-white border border-teal-500/30 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Approve AI Audit</span>
              </button>

              <button
                onClick={() => setSelectedIssue(null)}
                className="py-3 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
