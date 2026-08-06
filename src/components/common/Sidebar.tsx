import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PortalView } from '../../types';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  MapPin,
  Award,
  Bot,
  Bell,
  User,
  Settings,
  AlertTriangle,
  BarChart3,
  Building,
  Users,
  Megaphone,
  Layers,
  ChevronRight,
  Shield,
  PhoneCall
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { portalView, setPortalView, emergencyAlerts, user } = useApp();
  const [isHovered, setIsHovered] = useState(false);

  const activeEmergencies = emergencyAlerts.filter((e) => e.dispatchStatus !== 'contained').length;

  const isCitizen = portalView.startsWith('citizen');
  const isAdmin = portalView.startsWith('admin');

  if (portalView === 'landing' || portalView === 'auth') {
    return null;
  }

  interface NavItem {
    id: PortalView;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }

  const citizenNavItems: NavItem[] = [
    { id: 'citizen_dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'citizen_report', label: 'Report Issue', icon: PlusCircle },
    { id: 'citizen_my_reports', label: 'My Reports', icon: FileText },
    { id: 'citizen_notifications', label: 'Notifications', icon: Bell },
    { id: 'citizen_profile', label: 'Profile', icon: User },
  ];

  const adminNavItems: NavItem[] = [
    { id: 'admin_dashboard', label: 'Command Center', icon: LayoutDashboard },
    { id: 'admin_complaints', label: 'Complaints Engine', icon: FileText },
    { id: 'admin_map', label: 'Live GIS Map', icon: MapPin },
    { id: 'admin_emergency', label: 'Emergency Center', icon: AlertTriangle, badge: activeEmergencies },
    { id: 'admin_departments', label: 'Departments', icon: Building },
    { id: 'admin_announcements', label: 'Announcements', icon: Megaphone },
    { id: 'admin_users', label: 'User Management', icon: Users },
    { id: 'admin_settings', label: 'AI Settings', icon: Settings },
  ];

  const items: NavItem[] = isCitizen ? citizenNavItems : adminNavItems;

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative bg-slate-900 text-slate-300 min-h-[calc(100vh-4rem)] border-r border-slate-800 flex flex-col justify-between shrink-0 p-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] z-30 ${
        isHovered ? 'w-64' : 'w-20'
      }`}
    >
      <div className="space-y-5">
        {/* User Card Badge */}
        <div
          className={`p-2.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 flex items-center gap-3 transition-all ${
            isHovered ? 'px-3' : 'justify-center'
          }`}
          title={user.name}
        >
          <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-xl object-cover ring-2 ring-blue-500/40 shrink-0" />
          {isHovered && (
            <div className="overflow-hidden min-w-0 transition-opacity duration-300">
              <p className="text-xs font-bold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-blue-400 font-medium truncate">{user.badge}</p>
            </div>
          )}
        </div>

        {/* Portal Header Indicator */}
        <div className={`px-2 transition-all ${isHovered ? 'text-left' : 'text-center'}`}>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 truncate">
            {isHovered ? (isCitizen ? 'CITIZEN PORTAL' : 'ADMINISTRATOR PORTAL') : (isCitizen ? 'CITIZEN' : 'ADMIN')}
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = portalView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPortalView(item.id)}
                title={item.label}
                className={`w-full flex items-center ${
                  isHovered ? 'justify-between px-3.5 py-2.5' : 'justify-center p-2.5'
                } rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {isHovered && <span className="truncate">{item.label}</span>}
                </div>

                {isHovered && (
                  <>
                    {item.badge ? (
                      <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-red-500 text-white rounded-full animate-pulse shrink-0">
                        {item.badge}
                      </span>
                    ) : (
                      isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                    )}
                  </>
                )}

                {!isHovered && item.badge && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Support Card */}
      <div
        className={`p-3 bg-gradient-to-br from-blue-900/40 to-indigo-900/40 rounded-2xl border border-blue-500/20 text-center transition-all ${
          isHovered ? 'block' : 'flex items-center justify-center p-2.5'
        }`}
        title="24/7 Citizen Emergency Line: 1800-CIVIC-AI"
      >
        {isHovered ? (
          <>
            <p className="text-[11px] font-bold text-blue-300">Smart City Helpdesk</p>
            <p className="text-[10px] text-slate-400 mt-0.5">24/7 Emergency: 1800-CIVIC-AI</p>
          </>
        ) : (
          <PhoneCall className="w-4 h-4 text-blue-400" />
        )}
      </div>
    </aside>
  );
};
