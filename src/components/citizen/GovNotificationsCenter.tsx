import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NotificationItem } from '../../types';
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  UserCheck,
  Megaphone,
  CheckCheck,
  ArrowRight,
  ShieldCheck,
  Activity,
  FileText,
  Sparkles
} from 'lucide-react';

export const GovNotificationsCenter: React.FC = () => {
  const { notifications, markNotificationRead, clearAllNotifications, setPortalView, announcements, user } = useApp();
  const [filter, setFilter] = useState<'all' | 'gov_process' | 'announcements' | 'officer'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Filtered notifications
  const filteredNotifications = notifications.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.message.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === 'all') return true;
    if (filter === 'gov_process') return n.type === 'status_update';
    if (filter === 'officer') return n.type === 'officer_comment';
    if (filter === 'announcements') return n.type === 'emergency' || n.title.includes('Notice') || n.title.includes('Bulletin');
    return true;
  });

  const getNotificationIcon = (type: NotificationItem['type'], title: string) => {
    if (title.includes('Assigned') || type === 'officer_comment') {
      return <UserCheck className="w-5 h-5 text-indigo-500" />;
    }
    if (title.includes('Resolved') || title.includes('Completed')) {
      return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    }
    if (type === 'emergency' || title.includes('🚨')) {
      return <AlertTriangle className="w-5 h-5 text-rose-500" />;
    }
    if (title.includes('Notice') || title.includes('Bulletin') || title.includes('Broadcast')) {
      return <Megaphone className="w-5 h-5 text-amber-500" />;
    }
    return <Activity className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 text-white p-6 sm:p-8 shadow-xl border border-indigo-500/20">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 rounded-full text-xs font-semibold backdrop-blur-md text-blue-300 border border-blue-400/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Public Government Activity & Live Notification Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Government Process & Activity Notifications
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Track live municipal progress, official officer actions, field crew dispatches, SLA resolution status, and civic advisories for {user.ward || 'your ward'}.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {unreadCount > 0 && (
              <button
                onClick={clearAllNotifications}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 backdrop-blur-sm transition-all flex items-center gap-2"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All Read ({unreadCount})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards for Government Transparency */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Public Notifications</span>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{notifications.length}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Live Gov Process Updates</span>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {notifications.filter((n) => n.type === 'status_update').length}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Active Public Bulletins</span>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{announcements.length}</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Filters & Activity Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-4">
          {/* Controls Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                All Activity ({notifications.length})
              </button>
              <button
                onClick={() => setFilter('gov_process')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  filter === 'gov_process'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                Gov Work Progress
              </button>
              <button
                onClick={() => setFilter('officer')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  filter === 'officer'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                Officer Actions
              </button>
              <button
                onClick={() => setFilter('announcements')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  filter === 'announcements'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                Bulletins
              </button>
            </div>

            {/* Search Input */}
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-48 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none"
            />
          </div>

          {/* Notifications List */}
          <div className="space-y-3">
            {filteredNotifications.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <Bell className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-600 dark:text-slate-400">No matching notifications found</p>
                <p className="text-xs text-slate-400">Government activity and process updates will appear here in real-time.</p>
              </div>
            ) : (
              filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                    n.read
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-300 dark:border-blue-800/80 shadow-sm'
                  }`}
                >
                  {!n.read && (
                    <span className="absolute top-0 left-0 bottom-0 w-1 bg-blue-600" />
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                        {getNotificationIcon(n.type, n.title)}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{n.title}</h3>
                          {!n.read && (
                            <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase bg-blue-600 text-white rounded-md">
                              New
                            </span>
                          )}
                          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {n.timestamp}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.message}</p>

                        {/* Additional Action Links */}
                        <div className="flex items-center gap-4 pt-2 mt-2 border-t border-slate-100 dark:border-slate-800/60 text-xs">
                          {n.issueId && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setPortalView('citizen_my_reports');
                              }}
                              className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Track Issue {n.issueId} Process SLA</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          {!n.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markNotificationRead(n.id);
                              }}
                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-semibold"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar: Public Government Bulletins & Transparency Overview */}
        <div className="space-y-6">
          {/* Active Government Advisories */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-500" />
                <span>Municipal Bulletins</span>
              </h3>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-amber-500/10 text-amber-500 rounded">
                Official
              </span>
            </div>

            <div className="space-y-3">
              {announcements.map((anc) => (
                <div
                  key={anc.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 dark:text-white">{anc.title}</span>
                    <span className="text-[9px] font-bold text-slate-400">{anc.date}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">{anc.message}</p>
                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                    <span>{anc.department}</span>
                    <span className="text-blue-500">{anc.affectedWards.join(', ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Government Process Guarantee Box */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white border border-blue-500/30 shadow-lg space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="font-bold text-sm">Government Process Transparency</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every civic complaint undergoes transparent automated workflow verification. You receive instant push notifications whenever a municipal officer updates status, dispatches field teams, or completes work.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
