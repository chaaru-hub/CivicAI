import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldAlert, AlertTriangle, Phone, Radio, Clock, CheckCircle2, UserCheck, MapPin } from 'lucide-react';

export const EmergencyCenter: React.FC = () => {
  const { emergencyAlerts, dispatchEmergencyTeam, showToast } = useApp();

  const [timers, setTimers] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const next = { ...prev };
        emergencyAlerts.forEach((a) => {
          next[a.id] = (next[a.id] || a.timeElapsedSeconds) + 1;
        });
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [emergencyAlerts]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white shadow-xl shadow-red-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-xs font-extrabold backdrop-blur-md">
            <ShieldAlert className="w-4 h-4 animate-bounce" />
            <span>24/7 Municipal Emergency Dispatch Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Smart City SOS Rapid Response</h1>
          <p className="text-xs sm:text-sm text-red-100 max-w-xl leading-relaxed">
            Real-time monitoring of critical hazards (open storm drains, high-voltage electrical lines, gas leaks) requiring sub-15 minute field dispatch.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-white/20 text-center shrink-0 min-w-[220px]">
          <p className="text-xs font-bold text-red-200">Active SLA Dispatch Timer</p>
          <p className="text-3xl font-mono font-extrabold text-yellow-300 mt-1">
            {formatTime(timers['EMG-901'] || 420)}
          </p>
          <p className="text-[10px] text-white/80 mt-1">Target Response: &lt; 15 mins</p>
        </div>
      </div>

      {/* Emergency Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {emergencyAlerts.map((alert) => {
          const isDispatched = alert.dispatchStatus === 'dispatched';
          return (
            <div
              key={alert.id}
              className={`p-6 rounded-3xl border shadow-xl relative overflow-hidden transition-all ${
                isDispatched
                  ? 'bg-slate-900 border-emerald-500/40 text-white'
                  : 'bg-slate-950 border-red-500/60 text-white ring-2 ring-red-500/20'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-red-500 text-white animate-pulse">
                    CRITICAL SOS
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">{alert.id}</span>
                </div>
                <span className="text-xs text-amber-400 font-bold">{alert.ward}</span>
              </div>

              <div className="mt-4 space-y-3">
                <h3 className="text-base font-extrabold leading-snug">{alert.title}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{alert.location}</span>
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <p className="text-[10px] text-slate-400">Assigned Response Unit</p>
                    <p className="font-bold text-teal-400 truncate">{alert.assignedTeam}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <p className="text-[10px] text-slate-400">Dispatch Hotline</p>
                    <p className="font-bold text-white flex items-center gap-1">
                      <Phone className="w-3 h-3 text-emerald-400" />
                      <span>{alert.contactNumber}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  {isDispatched ? (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Field Emergency Team Dispatched to Site</span>
                      </div>
                      <span className="text-[10px] font-mono">EN ROUTE</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => dispatchEmergencyTeam(alert.id)}
                      className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-extrabold text-xs shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 transition-all"
                    >
                      <Radio className="w-4 h-4 animate-ping" />
                      <span>DISPATCH EMERGENCY FIELD TEAM NOW</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
