import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateTime, getIssueProgress } from '../../utils/dateUtils';
import { WorkProgressBar } from '../common/WorkProgressBar';
import {
  PlusCircle,
  FileCheck2,
  Award,
  Sparkles,
  MapPin,
  TrendingUp,
  Megaphone,
  ThumbsUp,
  CheckCircle2,
  ChevronRight,
  Clock
} from 'lucide-react';

export const CitizenDashboard: React.FC = () => {
  const { user, issues, setPortalView, upvoteIssue, announcements } = useApp();

  // Dynamically calculate user's real submitted and resolved complaint counts
  const userMyIssues = issues.filter(
    (i) => i.citizenId === user.id || i.citizenName.toLowerCase() === user.name.toLowerCase()
  );
  
  const totalSubmitted = Math.max(userMyIssues.length, user.reportsSubmitted || 0);
  const totalResolved = userMyIssues.filter((i) => i.status === 'resolved').length;
  const pendingCount = Math.max(0, totalSubmitted - totalResolved);

  const resolutionRate = totalSubmitted > 0 ? Math.round((totalResolved / totalSubmitted) * 100) : 100;
  const civicHealthScore = Math.min(100, Math.max(65, 75 + totalResolved * 5 - pendingCount * 2));

  // Filter active issues in user's ward or active across the city
  const userWardName = user.ward || 'Ward 82 - Anna Nagar';
  const wardIssues = issues.filter((i) => i.ward === userWardName || i.address.includes(userWardName.split(' ')[0]));
  const activeWardIssues = wardIssues.filter((i) => i.status !== 'resolved');
  
  const displayIssues = activeWardIssues.length > 0 ? activeWardIssues.slice(0, 5) : issues.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500 text-white p-6 sm:p-8 shadow-xl shadow-blue-500/10">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{userWardName} Active Resident</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user.name}! 👋
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl leading-relaxed">
              Your reported issues have directly improved municipal response in {userWardName}. Keep building a safer smart city!
            </p>
          </div>

          <button
            onClick={() => setPortalView('citizen_report')}
            className="px-6 py-3.5 bg-white text-blue-600 hover:bg-blue-50 font-extrabold text-xs rounded-2xl shadow-xl flex items-center gap-2 transition-all shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report New Civic Issue</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Civic Health Score */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Civic Health Score</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{civicHealthScore} / 100</p>
          <p className="text-[10px] text-emerald-500 font-semibold mt-1">Synced with {userWardName}</p>
        </div>

        {/* Reports Submitted */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Reports Submitted</span>
            <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{totalSubmitted}</p>
          <p className="text-[10px] text-blue-500 font-semibold mt-1">
            {pendingCount > 0 ? `${pendingCount} currently active` : 'All reports processed'}
          </p>
        </div>

        {/* Resolved Complaints */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Resolved Complaints</span>
            <div className="p-2 bg-teal-500/10 text-teal-500 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{totalResolved}</p>
          <p className="text-[10px] text-teal-500 font-semibold mt-1">{resolutionRate}% Resolution Rate</p>
        </div>

        {/* Reward Points */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Reward Points</span>
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{user.rewardPoints} PTS</p>
          <p className="text-[10px] text-amber-500 font-semibold mt-1">{user.badge || 'Verified Resident'}</p>
        </div>
      </div>

      {/* Grid Content: Active Ward Issues & Municipal Bulletins */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Issues Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-500" />
              <span>Active Issues in {userWardName}</span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </h3>
            <button
              onClick={() => setPortalView('citizen_my_reports')}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>View My Reports ({userMyIssues.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {displayIssues.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
                No active complaints reported in this area yet. Click "Report New Civic Issue" to submit one!
              </div>
            ) : (
              displayIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                      <img src={issue.photoUrl} alt={issue.title} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                          {issue.category.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">{issue.id}</span>
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          • <Clock className="w-3 h-3 text-blue-500 inline" /> {formatDateTime(issue.createdAt)}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1 leading-snug">{issue.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{issue.address}</p>
                      <div className="w-48 sm:w-60 mt-2">
                        <WorkProgressBar progress={getIssueProgress(issue)} size="sm" />
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 gap-2">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-extrabold uppercase rounded-lg ${
                        issue.status === 'resolved'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : issue.status === 'in_progress'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                          : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                      }`}
                    >
                      {issue.status.replace('_', ' ')}
                    </span>

                    <button
                      onClick={() => upvoteIssue(issue.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        issue.upvotedByMe
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{issue.upvotes}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Municipal Bulletins & Ward Alert */}
        <div className="space-y-6">
          {/* Government Announcements */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-500" />
              <span>Municipal Bulletins</span>
            </h3>

            <div className="space-y-3">
              {announcements.map((anc) => (
                <div key={anc.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 dark:text-white">{anc.title}</span>
                    <span className="text-[9px] font-bold uppercase text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">
                      {anc.category.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">{anc.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Ward Status Alert Widget */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white border border-indigo-500/30 shadow-lg space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-400" />
              <h3 className="font-bold text-sm">{userWardName} Status</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Field inspection teams are currently active in {userWardName}. Priority repair SLA response time is within 4 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
