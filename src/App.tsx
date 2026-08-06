import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { CommandPalette } from './components/common/CommandPalette';
import { Toast } from './components/common/Toast';
import { AuthModal } from './components/auth/AuthModal';

import { LandingPage } from './components/landing/LandingPage';
import { CitizenDashboard } from './components/citizen/CitizenDashboard';
import { ReportIssueForm } from './components/citizen/ReportIssueForm';
import { ComplaintTracker } from './components/citizen/ComplaintTracker';
import { RewardsView } from './components/citizen/RewardsView';
import { AIChatbot } from './components/citizen/AIChatbot';
import { GovNotificationsCenter } from './components/citizen/GovNotificationsCenter';
import { UserProfileView } from './components/citizen/UserProfileView';

import { AdminDashboard } from './components/admin/AdminDashboard';
import { ComplaintManagementTable } from './components/admin/ComplaintManagementTable';
import { EmergencyCenter } from './components/admin/EmergencyCenter';
import { DepartmentAnalytics } from './components/admin/DepartmentAnalytics';
import { AnnouncementCenter } from './components/admin/AnnouncementCenter';
import { UserManagement } from './components/admin/UserManagement';
import { AISettings } from './components/admin/AISettings';

import { GISMap } from './components/common/GISMap';

const MainContent: React.FC = () => {
  const { portalView, setPortalView } = useApp();

  if (portalView === 'landing') {
    return <LandingPage />;
  }
  if (portalView === 'auth') {
    return <AuthModal isOpen={true} onClose={() => setPortalView('landing')} />;
  }

  const renderView = () => {
    switch (portalView) {
      // Citizen Views
      case 'citizen_dashboard':
        return <CitizenDashboard />;
      case 'citizen_report':
        return <ReportIssueForm />;
      case 'citizen_my_reports':
        return <ComplaintTracker />;
      case 'citizen_map':
        return <GISMap />;
      case 'citizen_rewards':
        return <RewardsView />;
      case 'citizen_ai_assistant':
        return <ReportIssueForm />;
      case 'citizen_notifications':
        return <GovNotificationsCenter />;
      case 'citizen_profile':
        return <UserProfileView />;

      // Admin Views
      case 'admin_dashboard':
        return <AdminDashboard />;
      case 'admin_complaints':
        return <ComplaintManagementTable />;
      case 'admin_map':
        return <GISMap />;
      case 'admin_emergency':
        return <EmergencyCenter />;
      case 'admin_departments':
        return <DepartmentAnalytics />;
      case 'admin_announcements':
        return <AnnouncementCenter />;
      case 'admin_users':
        return <UserManagement />;
      case 'admin_settings':
        return <AISettings />;

      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="flex flex-1 min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors relative overflow-hidden">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full transition-all duration-300 ease-in-out">
        {renderView()}
      </main>
      <AIChatbot />
    </div>
  );
};

export function App() {
  const { isAuthModalOpen, setIsAuthModalOpen, targetViewAfterAuth } = useApp();

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased selection:bg-blue-500 selection:text-white">
      <Header />
      <MainContent />
      <CommandPalette />
      <Toast />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        targetViewAfterAuth={targetViewAfterAuth}
      />
    </div>
  );
}

export default function AppWrapper() {
  return (
    <AppProvider>
      <App />
    </AppProvider>
  );
}
