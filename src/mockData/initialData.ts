import { CivicIssue, DepartmentStat, EmergencyAlert, Announcement, LeaderboardUser, User, Officer, NotificationItem } from '../types';
import { SAMPLE_IMAGES } from './sampleImages';
import {
  DEFAULT_AVATAR_USER,
  DEFAULT_AVATAR_ADMIN,
  DEFAULT_AVATAR_OFFICER,
  DEFAULT_AVATAR_FEMALE
} from '../utils/avatarUtils';

export const CURRENT_USER: User = {
  id: 'usr_101',
  name: 'Alex Morgan',
  email: 'alex.morgan@gmail.com',
  role: 'citizen',
  avatar: DEFAULT_AVATAR_USER,
  ward: 'Ward 82 - Anna Nagar',
  trustScore: 94,
  badge: 'Gold Civic Guardian',
  reportsSubmitted: 18,
  reportsResolved: 15,
  rewardPoints: 1250,
};

export const ADMIN_USER: User = {
  id: 'adm_001',
  name: 'Comm. Rajesh Sharma, IAS',
  email: 'commissioner@chennaicorporation.gov.in',
  role: 'admin',
  avatar: DEFAULT_AVATAR_ADMIN,
  department: 'Greater Chennai Corporation Command Center',
  employeeId: 'IAS-2021-940',
  designation: 'Municipal Commissioner',
  trustScore: 99,
  badge: 'Chief Administrator',
  reportsSubmitted: 45,
  reportsResolved: 45,
  rewardPoints: 5000,
};

export const MOCK_OFFICERS: Officer[] = [
  {
    id: 'off_1',
    name: 'Eng. Vikram Rao',
    department: 'Roads & Infrastructure',
    ward: 'Ward 82 - Anna Nagar',
    phone: '+91 98401 23456',
    avatar: DEFAULT_AVATAR_OFFICER,
    activeTasks: 4,
    rating: 4.8,
  },
  {
    id: 'off_2',
    name: 'Sarah Sundaram',
    department: 'Solid Waste Management',
    ward: 'Ward 91 - T. Nagar',
    phone: '+91 98402 34567',
    avatar: DEFAULT_AVATAR_FEMALE,
    activeTasks: 2,
    rating: 4.9,
  },
  {
    id: 'off_3',
    name: 'David Chen',
    department: 'Water Supply & Sewage (MWSSB)',
    ward: 'Ward 105 - Velachery',
    phone: '+91 98403 45678',
    avatar: DEFAULT_AVATAR_OFFICER,
    activeTasks: 5,
    rating: 4.7,
  },
  {
    id: 'off_4',
    name: 'Priya Venkatesh',
    department: 'Electricity & Lighting (TANGEDCO)',
    ward: 'Ward 65 - Adyar',
    phone: '+91 98404 56789',
    avatar: DEFAULT_AVATAR_FEMALE,
    activeTasks: 3,
    rating: 4.9,
  },
];

export const MOCK_ISSUES: CivicIssue[] = [];

export const MOCK_EMERGENCY_ALERTS: EmergencyAlert[] = [
  {
    id: 'EMG-901',
    title: 'Uncovered 3M Deep Storm Drain Manhole',
    category: 'manhole',
    location: '22 LB Road, Adyar (Near St. Patrick School)',
    ward: 'Ward 65 - Adyar',
    severity: 'critical',
    timeElapsedSeconds: 420,
    dispatchStatus: 'dispatched',
    assignedTeam: 'GCC Rapid Response Unit 2',
    contactNumber: '+91 44 2538 4520',
    lat: 13.0012,
    lng: 80.2565
  },
  {
    id: 'EMG-902',
    title: 'Exposed High-Voltage Sparking Cable',
    category: 'electrical_hazard',
    location: '109 Ambattur Industrial Estate Footpath',
    ward: 'Ward 48 - Ambattur',
    severity: 'critical',
    timeElapsedSeconds: 180,
    dispatchStatus: 'pending',
    assignedTeam: 'TANGEDCO Grid Safety Emergency Crew',
    contactNumber: '+91 44 2852 1100',
    lat: 13.0980,
    lng: 80.1610
  }
];

export const MOCK_DEPARTMENTS: DepartmentStat[] = [
  {
    id: 'dept_1',
    name: 'Roads & Infrastructure',
    icon: 'Truck',
    totalComplaints: 1420,
    resolvedComplaints: 1280,
    pendingWork: 140,
    avgResponseHours: 4.2,
    satisfactionRate: 94.5,
    headOfficer: 'Chief Eng. K. V. Sharma',
    color: '#2563eb'
  },
  {
    id: 'dept_2',
    name: 'Solid Waste Management',
    icon: 'Trash2',
    totalComplaints: 980,
    resolvedComplaints: 940,
    pendingWork: 40,
    avgResponseHours: 2.8,
    satisfactionRate: 96.2,
    headOfficer: 'Director Anita Desai',
    color: '#166534'
  },
  {
    id: 'dept_3',
    name: 'Water Supply & Sewage (MWSSB)',
    icon: 'Droplets',
    totalComplaints: 840,
    resolvedComplaints: 760,
    pendingWork: 80,
    avgResponseHours: 5.1,
    satisfactionRate: 92.1,
    headOfficer: 'Supt. Eng. R. N. Pillai',
    color: '#0284c7'
  },
  {
    id: 'dept_4',
    name: 'Electricity & Lighting (TANGEDCO)',
    icon: 'Zap',
    totalComplaints: 610,
    resolvedComplaints: 590,
    pendingWork: 20,
    avgResponseHours: 3.0,
    satisfactionRate: 97.0,
    headOfficer: 'Chief Inspector S. Mehta',
    color: '#eab308'
  },
  {
    id: 'dept_5',
    name: 'Traffic & Transport',
    icon: 'Compass',
    totalComplaints: 430,
    resolvedComplaints: 410,
    pendingWork: 20,
    avgResponseHours: 1.9,
    satisfactionRate: 95.4,
    headOfficer: 'DCP Traffic Operations',
    color: '#dc2626'
  }
];

export const MOCK_LEADERBOARD: LeaderboardUser[] = [
  { rank: 1, name: 'Priya Verma', avatar: DEFAULT_AVATAR_FEMALE, points: 3450, badge: 'Diamond Civic Champion', reportsCount: 42, verifiedCount: 40, ward: 'Ward 82 - Anna Nagar' },
  { rank: 2, name: 'Alex Morgan', avatar: DEFAULT_AVATAR_USER, points: 1250, badge: 'Gold Civic Guardian', reportsCount: 18, verifiedCount: 15, ward: 'Ward 82 - Anna Nagar' },
  { rank: 3, name: 'Santhosh Kumar', avatar: DEFAULT_AVATAR_USER, points: 1100, badge: 'Silver Reporter', reportsCount: 14, verifiedCount: 13, ward: 'Ward 91 - T. Nagar' },
  { rank: 4, name: 'Samantha Wu', avatar: DEFAULT_AVATAR_FEMALE, points: 950, badge: 'Silver Reporter', reportsCount: 12, verifiedCount: 11, ward: 'Ward 105 - Velachery' },
  { rank: 5, name: 'David Miller', avatar: DEFAULT_AVATAR_USER, points: 880, badge: 'Bronze Resident', reportsCount: 9, verifiedCount: 9, ward: 'Ward 65 - Adyar' },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'anc-1',
    title: 'Monsoon Storm Drain Cleaning Drive',
    category: 'maintenance',
    message: 'Municipal drainage crews will be conducting desilting across Wards 82, 91, and 65 from Aug 6-10. Temporary lane restrictions may apply.',
    department: 'Water Supply & Sewage (MWSSB)',
    affectedWards: ['Ward 82', 'Ward 91', 'Ward 65'],
    date: '2026-08-05',
    priority: 'medium',
    active: true
  },
  {
    id: 'anc-2',
    title: 'Scheduled Water Shutdown Notice - Velachery',
    category: 'water_shutdown',
    message: 'Scheduled 4-hour water shutdown for main conduit pipeline repair in Ward 105 today between 14:00 and 18:00.',
    department: 'Water Supply & Sewage (MWSSB)',
    affectedWards: ['Ward 105 - Velachery'],
    date: '2026-08-05',
    priority: 'high',
    active: true
  }
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: '👷 Field Crew Dispatched to ISS-2026-8901',
    message: 'Road patching crew led by Eng. Vikram Rao is currently on site at 2nd Avenue, Anna Nagar East.',
    timestamp: '10 minutes ago',
    read: false,
    type: 'status_update',
    issueId: 'ISS-2026-8901'
  },
  {
    id: 'n-2',
    title: '🏆 You earned +50 Reward Points!',
    message: 'Your report "Hazardous Deep Pothole" has been verified by the GCC Civic Engine.',
    timestamp: '1 hour ago',
    read: true,
    type: 'reward'
  },
  {
    id: 'n-3',
    title: '📢 Municipal Announcement: Monsoon Drain Cleaning',
    message: 'Storm drain desilting drive scheduled for Ward 82 from Aug 6-10.',
    timestamp: '3 hours ago',
    read: true,
    type: 'announcement'
  }
];
