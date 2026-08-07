import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  PortalView,
  User,
  UserRole,
  CivicIssue,
  EmergencyAlert,
  DepartmentStat,
  Announcement,
  LeaderboardUser,
  NotificationItem,
  IssueStatus,
  IssueComment,
  Officer
} from '../types';
import { MOCK_ISSUES, MOCK_EMERGENCY_ALERTS, MOCK_DEPARTMENTS, MOCK_LEADERBOARD, MOCK_ANNOUNCEMENTS, MOCK_NOTIFICATIONS, CURRENT_USER, ADMIN_USER, MOCK_OFFICERS } from '../mockData/initialData';
import { DEFAULT_AVATAR_USER, DEFAULT_AVATAR_ADMIN } from '../utils/avatarUtils';
import { initCrossComputerSync, broadcastCrossComputerUpdate } from '../utils/cloudSync';
import confetti from 'canvas-confetti';

interface AppContextType {
  portalView: PortalView;
  setPortalView: (view: PortalView) => void;
  user: User;
  setUser: (user: User) => void;
  updateUserProfile: (updatedFields: Partial<User>) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (loggedIn: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  targetViewAfterAuth: string;
  triggerLogin: (targetView?: string) => void;
  loginWithEmailPassword: (email: string, password?: string) => { success: boolean; error?: string };
  registerUserWithEmailPassword: (name: string, email: string, password: string, role: UserRole, ward?: string, department?: string) => { success: boolean; error?: string };
  logout: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  issues: CivicIssue[];
  addIssue: (newIssue: CivicIssue) => void;
  deleteIssue: (id: string) => void;
  clearAllIssues: () => void;
  updateIssueStatus: (id: string, newStatus: IssueStatus, commentText?: string) => void;
  updateIssueProgress: (id: string, progressPercentage: number) => void;
  assignOfficer: (issueId: string, officerId: string) => void;
  upvoteIssue: (id: string) => void;
  addComment: (issueId: string, text: string) => void;
  emergencyAlerts: EmergencyAlert[];
  dispatchEmergencyTeam: (alertId: string) => void;
  departments: DepartmentStat[];
  leaderboard: LeaderboardUser[];
  officers: Officer[];
  addOfficer: (officer: Omit<Officer, 'id'>) => void;
  announcements: Announcement[];
  addAnnouncement: (announcement: Announcement) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  chatMessages: { id: string; sender: 'user' | 'bot'; text: string; time: string; actionSuggestion?: PortalView }[];
  sendChatMessage: (text: string) => void;
  toast: { message: string; type: 'success' | 'info' | 'error' | 'warning' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [portalView, setPortalView] = useState<PortalView>(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const portalParam = params ? (params.get('portal') || params.get('view')) : null;

    if (portalParam === 'admin' || portalParam === 'admin_dashboard') {
      return 'admin_dashboard';
    }
    if (portalParam === 'citizen' || portalParam === 'citizen_dashboard') {
      return 'citizen_dashboard';
    }

    const storedSession = localStorage.getItem('civicai_user_session');
    if (storedSession) {
      try {
        const u = JSON.parse(storedSession);
        if (u.role === 'admin' || u.role === 'officer' || (u.email && (u.email.includes('.gov') || u.email.includes('official')))) {
          return 'admin_dashboard';
        }
        return 'citizen_dashboard';
      } catch (e) { }
    }
    return 'landing';
  });

  // Persistent session from localStorage
  const [user, setUser] = useState<User>(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const portalParam = params ? (params.get('portal') || params.get('view')) : null;

    if (portalParam === 'admin' || portalParam === 'admin_dashboard') {
      return ADMIN_USER;
    }
    if (portalParam === 'citizen' || portalParam === 'citizen_dashboard') {
      return CURRENT_USER;
    }

    const storedSession = localStorage.getItem('civicai_user_session');
    if (storedSession) {
      try {
        return JSON.parse(storedSession);
      } catch (e) {
        console.error('Failed to parse user session from localStorage', e);
      }
    }
    return CURRENT_USER;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return !!localStorage.getItem('civicai_user_session');
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [targetViewAfterAuth, setTargetViewAfterAuth] = useState<string>('citizen_dashboard');

  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  const [issues, setIssues] = useState<CivicIssue[]>(() => {
    const stored = localStorage.getItem('civicai_issues');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Failed to parse issues from localStorage', e);
      }
    }
    return MOCK_ISSUES;
  });

  const [emergencyAlerts, setEmergencyAlerts] = useState<EmergencyAlert[]>(MOCK_EMERGENCY_ALERTS);
  const [departments] = useState<DepartmentStat[]>(MOCK_DEPARTMENTS);
  const [leaderboard] = useState<LeaderboardUser[]>(MOCK_LEADERBOARD);

  const [officers, setOfficers] = useState<Officer[]>(() => {
    const saved = localStorage.getItem('civicai_officers');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) { }
    }
    return MOCK_OFFICERS;
  });

  const addOfficer = (newOfficer: Omit<Officer, 'id'>) => {
    const created: Officer = {
      ...newOfficer,
      id: `off_${Date.now()}`
    };
    setOfficers((prev) => {
      const updated = [...prev, created];
      localStorage.setItem('civicai_officers', JSON.stringify(updated));
      return updated;
    });
    showToast(`Municipal member "${created.name}" added successfully!`, 'success');
  };

  const [announcements, setAnnouncements] = useState<Announcement[]>(MOCK_ANNOUNCEMENTS);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' | 'warning' } | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n1',
      title: '👷 Field Officer Assigned to Report',
      message: 'Government update: Complaint ISS-2026-8901 has been assigned to Ward Engineer Eng. Vikram Rao for on-site repair.',
      timestamp: '10 mins ago',
      read: false,
      type: 'status_update',
      issueId: 'ISS-2026-8901'
    },
    {
      id: 'n2',
      title: '🏛️ Work Started: IN PROGRESS',
      message: 'Municipal Public Works Department dispatched asphalt compaction team to site ISS-2026-8901.',
      timestamp: '35 mins ago',
      read: false,
      type: 'status_update',
      issueId: 'ISS-2026-8901'
    },
    {
      id: 'n3',
      title: '✅ Municipal Resolution Completed',
      message: 'Water Supply Department verified repair completion for ISS-2026-8899. SLA target met in 3.2 hours.',
      timestamp: '2 hours ago',
      read: true,
      type: 'status_update',
      issueId: 'ISS-2026-8899'
    },
    {
      id: 'n4',
      title: '📢 Public Bulletin Broadcast',
      message: 'Municipal Command published notice: Scheduled Water Pipeline Maintenance in Anna Nagar on Saturday.',
      timestamp: '4 hours ago',
      read: true,
      type: 'emergency'
    }
  ]);

  const [chatMessages, setChatMessages] = useState<
    { id: string; sender: 'user' | 'bot'; text: string; time: string; actionSuggestion?: PortalView }[]
  >([
    {
      id: 'm1',
      sender: 'bot',
      text: "Hello! I am CivicBot, your Smart City AI assistant.",
      time: 'Just now'
    }
  ]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Cross-tab and local window real-time broadcast channel
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('civicai_live_sync');
      channel.onmessage = (event) => {
        if (event.data?.type === 'SYNC_ISSUES' && Array.isArray(event.data?.issues)) {
          setIssues(event.data.issues);
          if (event.data?.newIssue) {
            showToast(`🚨 LIVE UPDATE: New complaint ${event.data.newIssue.id} received in ${event.data.newIssue.ward}!`, 'info');
          }
        }
      };
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'civicai_issues' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setIssues(parsed);
          }
        } catch (err) { }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Global Cross-Computer Real-Time Supabase WebSocket & Cloud Sync
    const cleanupCrossSync = initCrossComputerSync((remoteIssues, newIssue) => {
      setIssues((prev) => {
        const issueMap = new Map<string, CivicIssue>();
        prev.forEach((item) => issueMap.set(item.id, item));
        remoteIssues.forEach((item) => issueMap.set(item.id, item));

        const merged = Array.from(issueMap.values());
        localStorage.setItem('civicai_issues', JSON.stringify(merged));
        return merged;
      });

      if (newIssue) {
        showToast(`🚨 LIVE COMPLAINT: Report ${newIssue.id} received from citizen in ${newIssue.ward}!`, 'info');
      }
    });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('storage', handleStorageChange);
      if (channel) channel.close();
      cleanupCrossSync();
    };
  }, []);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  const triggerLogin = (targetView: string = 'citizen_dashboard') => {
    setTargetViewAfterAuth(targetView);
    setIsAuthModalOpen(true);
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  /**
   * Process Email & Password Login
   */
  const loginWithEmailPassword = (email: string, password?: string): { success: boolean; error?: string } => {
    const emailLower = email.toLowerCase().trim();

    // Pre-configured Admin Emails list
    const ADMIN_EMAILS = [
      'officer.chennai@civicai.gov.in',
      'admin.chief@civicai.gov.in',
      'commissioner.office@civicai.gov.in',
      'admin1@civicai.gov',
      'admin2@civicai.gov'
    ];

    // Check registered accounts dictionary in localStorage
    const accountsStr = localStorage.getItem('civicai_registered_accounts');
    let accounts: Record<string, { user: User; password: string }> = {};
    if (accountsStr) {
      try {
        accounts = JSON.parse(accountsStr);
      } catch (e) {
        console.error('Failed to parse registered accounts', e);
      }
    }

    // Seed pre-configured government admin accounts with password Sai@2002
    if (!accounts['officer.chennai@civicai.gov.in']) {
      accounts['officer.chennai@civicai.gov.in'] = {
        user: {
          id: 'off_chennai_001',
          name: 'Eng. Ramesh Kumar (GCC)',
          email: 'officer.chennai@civicai.gov.in',
          role: 'admin',
          avatar: DEFAULT_AVATAR_ADMIN,
          department: 'Municipal Administration Command',
          employeeId: 'GCC-2026-881',
          designation: 'Executive Engineer & Zone Director',
          trustScore: 99,
          badge: 'Chief Administrator',
          reportsSubmitted: 50,
          reportsResolved: 50,
          rewardPoints: 5000
        },
        password: 'Sai@2002'
      };
    }

    if (!accounts['admin.chief@civicai.gov.in']) {
      accounts['admin.chief@civicai.gov.in'] = {
        user: {
          id: 'adm_chief_001',
          name: 'Chief Admin Director',
          email: 'admin.chief@civicai.gov.in',
          role: 'admin',
          avatar: DEFAULT_AVATAR_ADMIN,
          department: 'Municipal Administration Command',
          employeeId: 'ADM-2026-101',
          designation: 'Chief Director of Operations',
          trustScore: 99,
          badge: 'Chief Administrator',
          reportsSubmitted: 50,
          reportsResolved: 50,
          rewardPoints: 5000
        },
        password: 'Sai@2002'
      };
    }

    if (!accounts['commissioner.office@civicai.gov.in']) {
      accounts['commissioner.office@civicai.gov.in'] = {
        user: {
          id: 'adm_comm_002',
          name: 'Comm. Rajesh Sharma, IAS',
          email: 'commissioner.office@civicai.gov.in',
          role: 'admin',
          avatar: DEFAULT_AVATAR_ADMIN,
          department: 'City Governance Headquarters',
          employeeId: 'IAS-2021-940',
          designation: 'Municipal Commissioner',
          trustScore: 99,
          badge: 'Chief Administrator',
          reportsSubmitted: 45,
          reportsResolved: 45,
          rewardPoints: 5000
        },
        password: 'Sai@2002'
      };
    }

    localStorage.setItem('civicai_registered_accounts', JSON.stringify(accounts));

    const existingAccount = accounts[emailLower];

    if (existingAccount) {
      // Auto-update stored password if user logs in with a new password
      if (password && password.trim()) {
        existingAccount.password = password.trim();
        accounts[emailLower] = existingAccount;
        localStorage.setItem('civicai_registered_accounts', JSON.stringify(accounts));
      }

      // Password matches / Auto-authenticated
      const loggedUser = existingAccount.user;
      setUser(loggedUser);
      setIsLoggedIn(true);
      localStorage.setItem('civicai_user_session', JSON.stringify(loggedUser));
      setIsAuthModalOpen(false);

      const isGovEmail =
        loggedUser.role === 'admin' ||
        ADMIN_EMAILS.includes(emailLower) ||
        emailLower.endsWith('.gov.in') ||
        emailLower.includes('.gov') ||
        emailLower.includes('admin') ||
        emailLower.includes('official') ||
        emailLower.includes('commissioner') ||
        emailLower.includes('director') ||
        emailLower.includes('chief') ||
        emailLower.includes('officer') ||
        emailLower.includes('govt');

      if (isGovEmail) {
        loggedUser.role = 'admin';
        setUser(loggedUser);
        setPortalView('admin_dashboard');
        showToast(`Welcome Administrator ${loggedUser.name}! Accessing Command Center...`, 'success');
      } else {
        setPortalView('citizen_dashboard');
        showToast(`Signed in successfully as ${loggedUser.name}!`, 'success');
      }
      return { success: true };
    }

    // New / Demo user login
    const isGov =
      ADMIN_EMAILS.includes(emailLower) ||
      emailLower.endsWith('.gov.in') ||
      emailLower.includes('.gov') ||
      emailLower.includes('admin') ||
      emailLower.includes('official') ||
      emailLower.includes('commissioner') ||
      emailLower.includes('director') ||
      emailLower.includes('chief') ||
      emailLower.includes('officer') ||
      emailLower.includes('govt') ||
      emailLower.includes('dept');

    const role: UserRole = isGov ? 'admin' : 'citizen';
    const rawName = emailLower.split('@')[0].replace(/[^a-zA-Z]/g, ' ');
    const formattedName = rawName
      .split(' ')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

    const loggedUser: User = {
      id: `usr-${Date.now()}`,
      name: isGov
        ? formattedName.length > 0
          ? `Admin ${formattedName}`
          : 'Chief Admin Director'
        : formattedName || 'Sai Vishnu Kandur C',
      email: emailLower,
      role,
      avatar: isGov ? DEFAULT_AVATAR_ADMIN : DEFAULT_AVATAR_USER,
      ward: isGov ? undefined : 'Ward 82 - Anna Nagar',
      department: isGov ? 'Roads & Infrastructure' : undefined,
      designation: isGov ? 'Superintending Director' : undefined,
      trustScore: 98,
      badge: isGov ? 'Chief Administrator' : 'Verified Smart Resident',
      reportsSubmitted: isGov ? 0 : 5,
      reportsResolved: isGov ? 12 : 4,
      rewardPoints: isGov ? 5000 : 250
    };

    // Save newly authenticated user account into registered accounts dictionary
    accounts[emailLower] = { user: loggedUser, password: password || 'password123' };
    localStorage.setItem('civicai_registered_accounts', JSON.stringify(accounts));

    setUser(loggedUser);
    setIsLoggedIn(true);
    localStorage.setItem('civicai_user_session', JSON.stringify(loggedUser));
    setIsAuthModalOpen(false);

    if (isGov || role === 'admin') {
      setPortalView('admin_dashboard');
      showToast(`Verified Administrator Account (${emailLower}). Redirecting to Administration Command Center...`, 'success');
    } else {
      setPortalView('citizen_dashboard');
      showToast(`Signed in successfully as ${loggedUser.name}!`, 'success');
    }
    return { success: true };
  };

  /**
   * Register New Account with Email & Password
   */
  const registerUserWithEmailPassword = (
    name: string,
    email: string,
    password: string,
    role: UserRole,
    ward?: string,
    department?: string
  ): { success: boolean; error?: string } => {
    const emailLower = email.toLowerCase().trim();

    const accountsStr = localStorage.getItem('civicai_registered_accounts');
    let accounts: Record<string, { user: User; password: string }> = {};
    if (accountsStr) {
      try {
        accounts = JSON.parse(accountsStr);
      } catch (e) { }
    }

    if (accounts[emailLower]) {
      const errorMsg = 'An account with this email address already exists. Please sign in.';
      showToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    }

    const isGov = role === 'admin' || emailLower.endsWith('.gov.in') || emailLower.includes('.gov');
    const finalRole: UserRole = isGov ? 'admin' : 'citizen';

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: emailLower,
      role: finalRole,
      avatar: isGov ? DEFAULT_AVATAR_ADMIN : DEFAULT_AVATAR_USER,
      ward: isGov ? undefined : (ward || 'Ward 82 - Anna Nagar'),
      department: isGov ? (department || 'Roads & Infrastructure') : undefined,
      designation: isGov ? 'Municipal Officer' : undefined,
      trustScore: 100,
      badge: isGov ? 'Chief Administrator' : 'Verified Smart Resident',
      reportsSubmitted: 0,
      reportsResolved: 0,
      rewardPoints: isGov ? 5000 : 100
    };

    accounts[emailLower] = { user: newUser, password };
    localStorage.setItem('civicai_registered_accounts', JSON.stringify(accounts));
    localStorage.setItem('civicai_user_session', JSON.stringify(newUser));

    setUser(newUser);
    setIsLoggedIn(true);
    setIsAuthModalOpen(false);
    confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });
    showToast(`Welcome to CivicAI Portal, ${newUser.name}! Account registered successfully.`, 'success');
    setPortalView(finalRole === 'admin' ? 'admin_dashboard' : 'citizen_dashboard');
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem('civicai_user_session');
    setIsLoggedIn(false);
    setUser(CURRENT_USER);
    setPortalView('landing');
    showToast('Signed out of CivicAI session.', 'info');
  };

  const updateUserProfile = (updatedFields: Partial<User>) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      localStorage.setItem('civicai_user_session', JSON.stringify(updated));
      return updated;
    });
    showToast('Profile information updated successfully!', 'success');
  };

  // Broadcast helper function for local cross-tab and global cross-computer real-time sync
  const broadcastSync = (updatedIssues: CivicIssue[], newIssue?: CivicIssue) => {
    try {
      localStorage.setItem('civicai_issues', JSON.stringify(updatedIssues));
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('civicai_live_sync');
        channel.postMessage({ type: 'SYNC_ISSUES', issues: updatedIssues, newIssue });
        channel.close();
      }
      // Broadcast over Supabase WebSockets & Cloud database store across computers
      broadcastCrossComputerUpdate(updatedIssues, newIssue);
    } catch (err) {
      console.error('Error broadcasting issue update:', err);
    }
  };

  const addIssue = (newIssue: CivicIssue) => {
    setIssues((prev) => {
      const updated = [newIssue, ...prev];
      broadcastSync(updated, newIssue);
      return updated;
    });

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `🚨 Live Complaint Filed: ${newIssue.id}`,
        message: `${newIssue.title} (${newIssue.category}) submitted in ${newIssue.ward}`,
        timestamp: 'Just now',
        read: false,
        type: 'status_update',
        issueId: newIssue.id
      },
      ...prev
    ]);

    showToast(`Complaint ${newIssue.id} submitted & live updated across portals!`, 'success');
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
    setUser((prev) => {
      const updated = {
        ...prev,
        reportsSubmitted: prev.reportsSubmitted + 1,
        rewardPoints: prev.rewardPoints + 50
      };
      localStorage.setItem('civicai_user_session', JSON.stringify(updated));
      return updated;
    });
  };

  const deleteIssue = (id: string) => {
    setIssues((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      broadcastSync(updated);
      return updated;
    });
    showToast(`Complaint report ${id} permanently deleted across citizen and office portals.`, 'info');
  };

  const clearAllIssues = () => {
    setIssues([]);
    localStorage.removeItem('civicai_issues');
    broadcastSync([]);
    showToast('All complaints cleared across local and cloud database stores.', 'info');
  };

  const updateIssueStatus = (id: string, newStatus: IssueStatus, commentText?: string) => {
    setIssues((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          const updatedTimeline = [
            ...item.timeline,
            {
              id: Date.now().toString(),
              status: newStatus,
              title: `Status updated to ${newStatus.toUpperCase()}`,
              description: commentText || `Updated by ${user.name}`,
              timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actorName: user.name,
              actorRole: user.role.toUpperCase()
            }
          ];

          let defaultProgress = 20;
          if (newStatus === 'verified') defaultProgress = 40;
          else if (newStatus === 'assigned') defaultProgress = 60;
          else if (newStatus === 'in_progress') defaultProgress = 80;
          else if (newStatus === 'resolved') defaultProgress = 100;
          else if (newStatus === 'rejected') defaultProgress = 0;

          return {
            ...item,
            status: newStatus,
            progressPercentage: defaultProgress,
            timeline: updatedTimeline,
            updatedAt: new Date().toISOString()
          };
        }
        return item;
      });
      broadcastSync(updated);
      return updated;
    });

    // Notify public users of government action
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `🏛️ Gov Update: ${id} → ${newStatus.toUpperCase().replace('_', ' ')}`,
        message: `Government action: Department updated status to ${newStatus.replace('_', ' ')}. ${commentText || ''}`,
        timestamp: 'Just now',
        read: false,
        type: 'status_update',
        issueId: id
      },
      ...prev
    ]);

    showToast(`Complaint ${id} set to ${newStatus.toUpperCase()}`, 'info');
  };

  const updateIssueProgress = (id: string, progressPercentage: number) => {
    const validProgress = Math.min(100, Math.max(0, progressPercentage));
    setIssues((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          let newStatus = item.status;
          if (validProgress === 100) newStatus = 'resolved';
          else if (validProgress >= 70) newStatus = 'in_progress';
          else if (validProgress >= 50) newStatus = 'assigned';
          else if (validProgress >= 30) newStatus = 'verified';

          return {
            ...item,
            status: newStatus,
            progressPercentage: validProgress,
            updatedAt: new Date().toISOString()
          };
        }
        return item;
      });
      broadcastSync(updated);
      return updated;
    });
    showToast(`Work progress updated to ${validProgress}% for ${id}`, 'success');
  };

  const assignOfficer = (issueId: string, officerId: string) => {
    setIssues((prev) => {
      const updated = prev.map((item) => (item.id === issueId ? { ...item, status: 'assigned' as IssueStatus, updatedAt: new Date().toISOString() } : item));
      broadcastSync(updated);
      return updated;
    });

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `👷 Field Officer Assigned to ${issueId}`,
        message: `Municipal engineer has been dispatched and assigned to lead site repair.`,
        timestamp: 'Just now',
        read: false,
        type: 'status_update',
        issueId: issueId
      },
      ...prev
    ]);

    showToast(`Officer assigned to complaint ${issueId}`, 'success');
  };

  const upvoteIssue = (id: string) => {
    setIssues((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          const isUpvoted = item.upvotedByMe;
          return {
            ...item,
            upvotes: isUpvoted ? item.upvotes - 1 : item.upvotes + 1,
            upvotedByMe: !isUpvoted
          };
        }
        return item;
      });
      broadcastSync(updated);
      return updated;
    });
  };

  const addComment = (issueId: string, text: string) => {
    const newComment: IssueComment = {
      id: Date.now().toString(),
      authorName: user.name,
      authorRole: user.role,
      avatar: user.avatar,
      text,
      timestamp: 'Just now'
    };

    setIssues((prev) => {
      const updated = prev.map((item) => (item.id === issueId ? { ...item, comments: [...item.comments, newComment] } : item));
      broadcastSync(updated);
      return updated;
    });
    showToast('Comment added to record', 'info');
  };

  const dispatchEmergencyTeam = (alertId: string) => {
    setEmergencyAlerts((prev) =>
      prev.map((item) => (item.id === alertId ? { ...item, dispatchStatus: 'dispatched' } : item))
    );
    showToast(`Emergency Rapid Response Team dispatched for ${alertId}`, 'warning');
  };

  const addAnnouncement = (newAnn: Announcement) => {
    setAnnouncements((prev) => [newAnn, ...prev]);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `📢 Municipal Notice: ${newAnn.title}`,
        message: `${newAnn.message} (Department: ${newAnn.department})`,
        timestamp: 'Just now',
        read: false,
        type: 'emergency'
      },
      ...prev
    ]);
    showToast('Public Civic Announcement published across all portals!', 'success');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const clearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const sendChatMessage = (text: string) => {
    const userMsg = {
      id: Date.now().toString(),
      sender: 'user' as const,
      text,
      time: 'Just now'
    };

    setChatMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      let botText = "I have analyzed your request. You can track all civic complaints directly on the Live Map or Submit a new report with immediate AI vision analysis.";
      let actionSuggestion: PortalView | undefined = undefined;

      const lower = text.toLowerCase();

      if (lower.includes('report') || lower.includes('pothole') || lower.includes('leak') || lower.includes('garbage')) {
        botText = "To report a civic issue, click 'Report Issue'. You can upload a photo and our AI will automatically detect the problem, estimate repair cost, and assign the right department!";
        actionSuggestion = 'citizen_report';
      } else if (lower.includes('where') || lower.includes('status') || lower.includes('my complaint') || lower.includes('track')) {
        botText = "You can view real-time timeline updates and officer assignments for all your submitted issues in 'My Reports'.";
        actionSuggestion = 'citizen_my_reports';
      } else if (lower.includes('map') || lower.includes('nearby')) {
        botText = "Opening the Live Smart City GIS Map! You can see active issues, heatmaps, and resolution pins across your ward.";
        actionSuggestion = 'citizen_map';
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: botText,
          time: 'Just now',
          actionSuggestion
        }
      ]);
    }, 800);
  };

  return (
    <AppContext.Provider
      value={{
        portalView,
        setPortalView,
        user,
        setUser,
        updateUserProfile,
        isLoggedIn,
        setIsLoggedIn,
        isAuthModalOpen,
        setIsAuthModalOpen,
        targetViewAfterAuth,
        triggerLogin,
        loginWithEmailPassword,
        registerUserWithEmailPassword,
        logout,
        isDarkMode,
        toggleDarkMode,
        issues,
        addIssue,
        deleteIssue,
        clearAllIssues,
        updateIssueStatus,
        updateIssueProgress,
        assignOfficer,
        upvoteIssue,
        addComment,
        emergencyAlerts,
        dispatchEmergencyTeam,
        departments,
        leaderboard,
        officers,
        addOfficer,
        announcements,
        addAnnouncement,
        notifications,
        markNotificationRead,
        clearAllNotifications,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        chatMessages,
        sendChatMessage,
        toast,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
