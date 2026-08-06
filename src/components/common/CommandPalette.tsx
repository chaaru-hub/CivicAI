import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PortalView } from '../../types';
import { Search, PlusCircle, AlertTriangle, MapPin, Award, Shield, Moon, Sun, X, ArrowRight } from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setIsCommandPaletteOpen, setPortalView, toggleDarkMode, isDarkMode, setUser } = useApp();
  const [query, setQuery] = useState('');

  if (!isCommandPaletteOpen) return null;

  const actions = [
    { label: 'Report a Civic Issue', view: 'citizen_report' as PortalView, icon: PlusCircle, category: 'Citizen Action' },
    { label: 'My Reports & Complaints Tracker', view: 'citizen_my_reports' as PortalView, icon: Search, category: 'Citizen Action' },
    { label: 'Emergency Center & SOS Alerts', view: 'admin_emergency' as PortalView, icon: AlertTriangle, category: 'Government Admin' },
    { label: 'Complaints Engine & Data Table', view: 'admin_complaints' as PortalView, icon: Shield, category: 'Government Admin' },
    { label: 'Toggle Dark / Light Theme', action: toggleDarkMode, icon: isDarkMode ? Sun : Moon, category: 'Settings' },
  ];

  const filteredActions = actions.filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl overflow-hidden">
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Type a command or search platform (e.g. 'Report Pothole', 'Emergency', 'Map')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            autoFocus
          />
          <button onClick={() => setIsCommandPaletteOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-2 max-h-80 overflow-y-auto space-y-1">
          {filteredActions.length === 0 ? (
            <p className="p-4 text-center text-xs text-slate-500">No matching commands found.</p>
          ) : (
            filteredActions.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  onClick={() => {
                    if (item.view) {
                      setPortalView(item.view);
                    } else if (item.action) {
                      item.action();
                    }
                    setIsCommandPaletteOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 text-left transition-colors text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{item.label}</p>
                      <p className="text-[10px] text-slate-500">{item.category}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
          <span>Navigate with arrow keys</span>
          <span>Press ESC to exit</span>
        </div>
      </div>
    </div>
  );
};
