import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CivicIssue, IssueStatus } from '../../types';
import { formatDateTime, getIssueProgress } from '../../utils/dateUtils';
import { WorkProgressBar } from '../common/WorkProgressBar';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Building,
  ThumbsUp,
  MessageSquare,
  ChevronRight,
  Sparkles,
  Send,
  ShieldCheck,
  Trash2,
  EyeOff
} from 'lucide-react';

export const ComplaintTracker: React.FC = () => {
  const { issues, user, upvoteIssue, addComment, deleteIssue } = useApp();
  const [selectedIssueId, setSelectedIssueId] = useState<string>(issues[0]?.id || '');
  const [commentText, setCommentText] = useState('');

  const selectedIssue = issues.find((i) => i.id === selectedIssueId) || issues[0];

  const handleDelete = (issueId: string) => {
    if (window.confirm(`Are you sure you want to delete report ${issueId}? This will remove it from both your reports and the government office interface.`)) {
      deleteIssue(issueId);
      const remaining = issues.filter((i) => i.id !== issueId);
      if (remaining.length > 0) {
        setSelectedIssueId(remaining[0].id);
      } else {
        setSelectedIssueId('');
      }
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedIssue) return;
    addComment(selectedIssue.id, commentText);
    setCommentText('');
  };

  const steps: { status: IssueStatus; label: string; desc: string }[] = [
    { status: 'submitted', label: 'Submitted', desc: 'Report filed' },
    { status: 'verified', label: 'Verified', desc: 'Civic registry verified' },
    { status: 'assigned', label: 'Assigned', desc: 'Assigned to Ward Engineer' },
    { status: 'in_progress', label: 'In Progress', desc: 'Field crew dispatched' },
    { status: 'resolved', label: 'Resolved', desc: 'Verified resolution' }
  ];

  const getStepIndex = (status: IssueStatus) => {
    switch (status) {
      case 'submitted':
        return 0;
      case 'verified':
        return 1;
      case 'assigned':
        return 2;
      case 'in_progress':
        return 3;
      case 'resolved':
        return 4;
      default:
        return 0;
    }
  };

  const currentStepIdx = selectedIssue ? getStepIndex(selectedIssue.status) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">My Reported Issues</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track real-time resolution SLA status, assigned field officers, and community verification.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Independent Scrollable Complaint Stream */}
        <div className="space-y-3 max-h-[calc(100vh-14rem)] overflow-y-auto pr-2">
          {issues.map((issue) => (
            <div
              key={issue.id}
              onClick={() => setSelectedIssueId(issue.id)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                selectedIssue?.id === issue.id
                  ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 shadow-md ring-2 ring-blue-500/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                  {issue.id}
                </span>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-blue-500 shrink-0" />
                  {formatDateTime(issue.createdAt)}
                </span>
              </div>
              <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">{issue.title}</h4>
              <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{issue.address}</p>

              <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px]">
                <span className="font-semibold text-slate-400">{issue.department}</span>
                <span
                  className={`font-extrabold uppercase px-2 py-0.5 rounded ${
                    issue.status === 'resolved'
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : issue.status === 'in_progress'
                      ? 'bg-amber-500/10 text-amber-500'
                      : 'bg-blue-500/10 text-blue-500'
                  }`}
                >
                  {issue.status}
                </span>
              </div>
              <div className="mt-2">
                <WorkProgressBar progress={getIssueProgress(issue)} size="sm" />
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Independent Scrollable Detail Panel */}
        {selectedIssue && (
          <div key={selectedIssue.id} className="lg:col-span-2 max-h-[calc(100vh-14rem)] overflow-y-auto pr-2 smooth-slide-in-right">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-blue-500">{selectedIssue.id}</span>
                    <span className="text-xs font-bold text-slate-400">• {selectedIssue.ward}</span>
                    {(selectedIssue.isAnonymous || selectedIssue.citizenName === 'Anonymous Citizen') && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-500/10 text-teal-500 border border-teal-500/20 flex items-center gap-1">
                        <EyeOff className="w-3 h-3" /> Anonymous Report
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{selectedIssue.title}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{selectedIssue.address}</p>
                  <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5 mt-1.5 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20 w-fit">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Submitted: {formatDateTime(selectedIssue.createdAt)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => upvoteIssue(selectedIssue.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      selectedIssue.upvotedByMe
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>Upvote ({selectedIssue.upvotes})</span>
                  </button>

                  <button
                    onClick={() => handleDelete(selectedIssue.id)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-xl text-xs font-bold transition-all border border-red-500/20"
                    title="Delete Complaint Report"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Work Progress Bar Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                <WorkProgressBar progress={getIssueProgress(selectedIssue)} size="lg" />
              </div>

              {/* Stepper Timeline */}
              <div className="py-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-4">Resolution Progress SLA Timeline</p>
                <div className="grid grid-cols-5 gap-2 relative">
                  {steps.map((step, idx) => {
                    const isPassed = idx <= currentStepIdx;
                    return (
                      <div key={idx} className="flex flex-col items-center text-center space-y-2">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            isPassed
                              ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-lg'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isPassed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                        </div>
                        <p className={`text-[11px] font-bold ${isPassed ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                          {step.label}
                        </p>
                        <p className="text-[9px] text-slate-400 hidden sm:block">{step.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Image & Assigned Officer Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="h-48 rounded-2xl bg-slate-900 overflow-hidden relative border border-slate-800">
                  <img src={selectedIssue.photoUrl} alt={selectedIssue.title} className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[10px] text-teal-400 font-mono">
                    AI VERIFIED HAZARD
                  </div>
                </div>

                {/* Assigned Officer Details */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Municipal Engineer</span>
                    {selectedIssue.assignedOfficer ? (
                      <div className="flex items-center gap-3 mt-3">
                        <img
                          src={selectedIssue.assignedOfficer.avatar}
                          alt={selectedIssue.assignedOfficer.name}
                          className="w-12 h-12 rounded-xl object-cover ring-2 ring-blue-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{selectedIssue.assignedOfficer.name}</p>
                          <p className="text-[10px] text-blue-500">{selectedIssue.assignedOfficer.department}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Rating: ⭐ {selectedIssue.assignedOfficer.rating} / 5.0</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 mt-3">Routing to designated ward engineer...</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Department:</span>
                    <span className="font-bold text-emerald-500">{selectedIssue.department}</span>
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                  <span>Public & Officer Comments ({selectedIssue.comments.length})</span>
                </h4>

                <div className="space-y-2">
                  {selectedIssue.comments.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-900 dark:text-white">{c.authorName}</span>
                        <span className="text-[10px] text-slate-400">{c.timestamp}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{c.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleCommentSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a comment or update for the officer..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button type="submit" className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shrink-0">
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
