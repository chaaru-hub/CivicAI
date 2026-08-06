import React from 'react';
import { useApp } from '../../context/AppContext';
import { ADMIN_USER } from '../../mockData/initialData';
import { SAMPLE_IMAGES } from '../../mockData/sampleImages';
import {
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Brain,
  Clock,
  MapPin,
  Users,
  BarChart3,
  CheckCircle2,
  Bell,
  Zap,
  Building2,
  ChevronRight,
  Star,
  Layers,
  Cpu,
  Eye,
  LogIn,
  ShieldCheck
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { isLoggedIn, triggerLogin, setPortalView, setUser, setIsLoggedIn } = useApp();

  const handleReportClick = () => {
    if (!isLoggedIn) {
      triggerLogin('citizen_report');
    } else {
      setPortalView('citizen_report');
    }
  };

  const handleDashboardClick = () => {
    if (!isLoggedIn) {
      triggerLogin('citizen_dashboard');
    } else {
      setPortalView('citizen_dashboard');
    }
  };

  const handleAdminClick = () => {
    setUser(ADMIN_USER);
    setIsLoggedIn(true);
    setPortalView('admin_dashboard');
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen transition-colors">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Smart City Civic Infrastructure Platform</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Transforming Civic Issue Reporting with{' '}
              <span className="text-blue-600 dark:text-blue-400">
                Artificial Intelligence
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              CivicAI connects citizens and municipal corporations with computer vision hazard detection, live GIS spatial mapping, and automated field team routing.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={handleReportClick}
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 group transition-all"
              >
                <span>Report an Issue Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleDashboardClick}
                className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-bold text-xs border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                <LogIn className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>View Resident Dashboard</span>
              </button>

              <button
                onClick={handleAdminClick}
                className="w-full sm:w-auto px-6 py-4 bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs transition-all"
              >
                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400 inline mr-1.5" />
                <span>Gov Admin Command</span>
              </button>
            </div>
          </div>

          {/* Realistic Smart City AI Vision Showcase Card */}
          <div className="mt-14 relative max-w-5xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="ml-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  civicai-neural-vision-v4.2 // LIVE HAZARD TELEMETRY
                </span>
              </div>
              <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[10px] font-mono rounded-full font-bold">
                SYSTEM ONLINE
              </span>
            </div>

            {/* Realistic Photography Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              {/* Box 1: Pothole */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950 p-3 space-y-3">
                <div className="h-44 rounded-xl overflow-hidden relative border border-slate-200 dark:border-slate-800">
                  <img src={SAMPLE_IMAGES.pothole} alt="Pothole" className="w-full h-full object-cover" />
                  <div className="absolute inset-3 border-2 border-dashed border-blue-500 rounded-lg flex items-center justify-center bg-blue-500/10">
                    <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow absolute top-2 left-2">
                      [AI] Pothole Detected (96.8%)
                    </span>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-xs text-slate-900 dark:text-white">Pothole Road Surface Anomaly</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Routed to: Roads & Infrastructure (P2)</p>
                </div>
              </div>

              {/* Box 2: Waste Overflow */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950 p-3 space-y-3">
                <div className="h-44 rounded-xl overflow-hidden relative border border-slate-200 dark:border-slate-800">
                  <img src={SAMPLE_IMAGES.garbage} alt="Garbage Dump" className="w-full h-full object-cover" />
                  <div className="absolute inset-3 border-2 border-dashed border-emerald-500 rounded-lg flex items-center justify-center bg-emerald-500/10">
                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow absolute top-2 left-2">
                      [AI] Waste Dump (95.4%)
                    </span>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-xs text-slate-900 dark:text-white">Commercial Garbage Overflow</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Routed to: Solid Waste Dept (P3)</p>
                </div>
              </div>

              {/* Box 3: Manhole Hazard */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950 p-3 space-y-3">
                <div className="h-44 rounded-xl overflow-hidden relative border border-slate-200 dark:border-slate-800">
                  <img src={SAMPLE_IMAGES.manhole} alt="Uncovered Manhole" className="w-full h-full object-cover" />
                  <div className="absolute inset-3 border-2 border-red-500 rounded-lg flex items-center justify-center bg-red-500/10">
                    <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow absolute top-2 left-2">
                      [CRITICAL] Open Storm Drain
                    </span>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-xs text-slate-900 dark:text-white">Open Sewer Storm Drain</p>
                  <p className="text-[11px] text-red-600 font-bold mt-0.5">Rapid Rescue Team Dispatched</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Statistics Bar */}
      <section className="py-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { val: '48,920+', label: 'Complaints Submitted' },
              { val: '46,140+', label: 'Complaints Resolved' },
              { val: '14', label: 'Cities Connected' },
              { val: '94.8%', label: 'Citizen Satisfaction' },
              { val: '4.2 hrs', label: 'Average Resolution Time' }
            ].map((s, idx) => (
              <div key={idx} className="p-4">
                <p className="text-3xl sm:text-4xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tight">
                  {s.val}
                </p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Built for Smart Municipalities</h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-2">
              Combining artificial intelligence, spatial GIS tracking, and field team automation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Brain, title: 'AI Image Diagnostics', desc: 'Upload photos; instant computer vision classification & confidence scoring.' },
              { icon: Clock, title: 'Real-time SLA Timeline', desc: 'Step-by-step resolution tracking from report submission to officer sign-off.' },
              { icon: Layers, title: 'Automatic Department Routing', desc: 'Auto-directs complaints to designated ward engineers with zero manual delay.' },
              { icon: MapPin, title: 'Interactive GIS Spatial Maps', desc: 'Full GIS spatial layer map with heatmaps, ward boundaries, and live status markers.' },
              { icon: Users, title: 'Community Verification', desc: 'Citizens upvote issues and verify before/after repair photos.' },
              { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Executive KPIs, department resolution benchmarks, and PDF/Excel exports.' },
              { icon: Bell, title: 'Smart Alerts', desc: 'Automated SMS, push notifications, and public municipal announcements.' },
              { icon: Eye, title: 'Predictive Maintenance', desc: 'Machine learning forecasts road & utility failures before breakdowns occur.' }
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 w-fit">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-blue-600" />
            <span className="font-bold text-slate-900 dark:text-white text-sm">CivicAI Platform</span>
            <span>© 2026 Smart City Governance Corporation</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Open API Docs</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Help Center</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
