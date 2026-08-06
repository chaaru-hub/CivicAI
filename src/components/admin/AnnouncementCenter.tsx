import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Announcement } from '../../types';
import { Megaphone, Plus, Send, Bell, CheckCircle2 } from 'lucide-react';

export const AnnouncementCenter: React.FC = () => {
  const { announcements, addAnnouncement } = useApp();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<'maintenance' | 'emergency' | 'road_closure' | 'water_shutdown'>('maintenance');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;

    const newAnn: Announcement = {
      id: `anc-${Date.now()}`,
      title,
      category,
      message,
      department: 'Municipal Operations Command',
      affectedWards: ['Ward 1', 'Ward 4', 'Ward 7'],
      date: new Date().toISOString().slice(0, 10),
      priority: 'high',
      active: true
    };

    addAnnouncement(newAnn);
    setTitle('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Announcement Broadcast Center</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Publish municipal maintenance notices, road closure alerts, and emergency warnings across all citizen apps.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Broadcast Form */}
        <form onSubmit={handleSubmit} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-500" />
            <span>Create Public Bulletin</span>
          </h3>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Bulletin Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Scheduled Water Pipeline Maintenance"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="maintenance">Maintenance</option>
              <option value="road_closure">Road Closure</option>
              <option value="water_shutdown">Water Shutdown</option>
              <option value="emergency">Emergency Alert</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Notice Message</label>
            <textarea
              rows={4}
              required
              placeholder="Provide details about affected areas, times, and instructions..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Broadcast Push Notification</span>
          </button>
        </form>

        {/* Announcements Stream */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Active Municipal Bulletins ({announcements.length})</h3>

          {announcements.map((anc) => (
            <div key={anc.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 dark:text-white">{anc.title}</span>
                <span className="text-[10px] font-bold uppercase text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
                  {anc.category}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{anc.message}</p>
              <p className="text-[10px] text-slate-400">Published: {anc.date} • Dept: {anc.department}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
