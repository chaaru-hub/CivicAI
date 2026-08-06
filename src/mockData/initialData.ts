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

export const MOCK_ISSUES: CivicIssue[] = [
  {
    id: 'ISS-2026-8901',
    title: 'Hazardous Deep Pothole on 2nd Avenue Main Road',
    description: 'Large asphalt pavement fracture measuring 1.2m across near Anna Nagar Tower Metro Station Exit 2, causing severe traffic slowdown.',
    category: 'pothole',
    severity: 'high',
    priority: 'P2',
    status: 'assigned',
    department: 'Roads & Infrastructure',
    ward: 'Ward 82 - Anna Nagar',
    address: '2nd Avenue, Anna Nagar East',
    lat: 13.0850,
    lng: 80.2100,
    photoUrl: SAMPLE_IMAGES.pothole,
    aiDetection: {
      detectedIssue: 'Severe Pavement Pothole Anomaly',
      category: 'pothole',
      confidenceScore: 96.8,
      severity: 'high',
      priority: 'P2',
      estimatedCost: 2800, // in INR ₹
      estimatedResolutionHours: 24,
      suggestedDepartment: 'Roads & Infrastructure',
      duplicateScore: 12,
      boundingBoxes: [
        { x: 25, y: 30, width: 45, height: 45, label: 'Pothole (96.8%)', confidence: 96.8 }
      ],
      summary: 'High-confidence pavement structural defect detected on arterial corridor.',
      riskAlert: 'Cold asphalt mix patch recommended prior to peak evening commute.'
    },
    assignedOfficer: MOCK_OFFICERS[0],
    citizenId: 'usr_101',
    citizenName: 'Alex Morgan',
    citizenAvatar: DEFAULT_AVATAR_USER,
    upvotes: 24,
    upvotedByMe: true,
    comments: [
      {
        id: 'c1',
        authorName: 'Alex Morgan',
        authorRole: 'citizen',
        avatar: DEFAULT_AVATAR_USER,
        text: 'Nearly hit this pothole during morning rush hour. Please dispatch cold mix crew ASAP!',
        timestamp: '2 hours ago'
      },
      {
        id: 'c2',
        authorName: 'Eng. Vikram Rao',
        authorRole: 'officer',
        avatar: DEFAULT_AVATAR_OFFICER,
        text: 'Task assigned to Ward 82 Road Patch Unit. Asphalt crew scheduled for 14:00 today.',
        timestamp: '1 hour ago',
        isInternal: false
      }
    ],
    timeline: [
      {
        id: 't1',
        status: 'submitted',
        title: 'Report Registered',
        description: 'Report submitted by Alex Morgan with photo proof.',
        timestamp: '2026-08-05 08:30',
        actorName: 'Alex Morgan',
        actorRole: 'Resident'
      },
      {
        id: 't2',
        status: 'verified',
        title: 'AI Vision Verified',
        description: 'CivicAI Neural Engine verified 96.8% confidence road hazard.',
        timestamp: '2026-08-05 08:31',
        actorName: 'CivicAI Engine',
        actorRole: 'AI System'
      },
      {
        id: 't3',
        status: 'assigned',
        title: 'Assigned to Ward Engineer',
        description: 'Auto-routed to Eng. Vikram Rao (Roads & Infrastructure).',
        timestamp: '2026-08-05 09:15',
        actorName: 'Auto-Routing Bot',
        actorRole: 'System'
      }
    ],
    createdAt: '2026-08-05T08:30:00Z',
    updatedAt: '2026-08-05T09:15:00Z',
    verificationScore: 92
  },
  {
    id: 'ISS-2026-8902',
    title: 'Overflowing Municipal Waste Bin & Plastics Dump',
    description: 'Commercial market dumpsters overflowing onto pedestrian sidewalk on Pondy Bazaar.',
    category: 'garbage',
    severity: 'medium',
    priority: 'P3',
    status: 'in_progress',
    department: 'Solid Waste Management',
    ward: 'Ward 91 - T. Nagar',
    address: '112 Pondy Bazaar, Commercial Zone',
    lat: 13.0418,
    lng: 80.2341,
    photoUrl: SAMPLE_IMAGES.garbage,
    aiDetection: {
      detectedIssue: 'Solid Waste Bin Overflow',
      category: 'garbage',
      confidenceScore: 95.4,
      severity: 'medium',
      priority: 'P3',
      estimatedCost: 1200,
      estimatedResolutionHours: 6,
      suggestedDepartment: 'Solid Waste Management',
      duplicateScore: 5,
      boundingBoxes: [
        { x: 25, y: 20, width: 50, height: 60, label: 'Waste Overflow (95.4%)', confidence: 95.4 }
      ],
      summary: 'Solid waste container overflow spilling past pavement line.'
    },
    assignedOfficer: MOCK_OFFICERS[1],
    citizenId: 'usr_104',
    citizenName: 'Kavitha Rangarajan',
    citizenAvatar: DEFAULT_AVATAR_FEMALE,
    upvotes: 18,
    comments: [],
    timeline: [],
    createdAt: '2026-08-05T07:10:00Z',
    updatedAt: '2026-08-05T08:00:00Z',
    verificationScore: 88
  },
  {
    id: 'ISS-2026-8903',
    title: 'Burst Metro Water Pipeline Gushing onto Road',
    description: 'High-pressure clean water leakage from underground feeder pipe causing road flooding near Velachery Bypass.',
    category: 'water_leak',
    severity: 'high',
    priority: 'P1',
    status: 'assigned',
    department: 'Water Supply & Sewage (MWSSB)',
    ward: 'Ward 105 - Velachery',
    address: '88 Velachery Main Road',
    lat: 12.9750,
    lng: 80.2200,
    photoUrl: SAMPLE_IMAGES.water_leak,
    aiDetection: {
      detectedIssue: 'Water Main Leakage',
      category: 'water_leak',
      confidenceScore: 98.4,
      severity: 'high',
      priority: 'P1',
      estimatedCost: 8500,
      estimatedResolutionHours: 12,
      suggestedDepartment: 'Water Supply & Sewage (MWSSB)',
      duplicateScore: 0,
      boundingBoxes: [
        { x: 30, y: 25, width: 40, height: 50, label: 'Water Plume (98.4%)', confidence: 98.4 }
      ],
      summary: 'High volume pipeline fracture requiring main valve isolation.',
      riskAlert: 'Water loss rate estimated at 350L/min. Urgent isolation valve crew dispatched.'
    },
    assignedOfficer: MOCK_OFFICERS[2],
    citizenId: 'usr_108',
    citizenName: 'Marcus Vance',
    citizenAvatar: DEFAULT_AVATAR_USER,
    upvotes: 31,
    comments: [],
    timeline: [],
    createdAt: '2026-08-05T09:00:00Z',
    updatedAt: '2026-08-05T09:10:00Z',
    verificationScore: 95
  },
  {
    id: 'ISS-2026-8904',
    title: 'CRITICAL: Open Uncovered Storm Drain Manhole',
    description: '3-meter deep open storm drain manhole missing concrete slab cover near primary school crossing on LB Road. Severe fall risk.',
    category: 'manhole',
    severity: 'critical',
    priority: 'P1',
    status: 'in_progress',
    department: 'Water Supply & Sewage (MWSSB)',
    ward: 'Ward 65 - Adyar',
    address: '22 LB Road, Adyar',
    lat: 13.0012,
    lng: 80.2565,
    photoUrl: SAMPLE_IMAGES.manhole,
    aiDetection: {
      detectedIssue: 'Uncovered Storm Drain Hazard',
      category: 'manhole',
      confidenceScore: 99.1,
      severity: 'critical',
      priority: 'P1',
      estimatedCost: 1500,
      estimatedResolutionHours: 2,
      suggestedDepartment: 'Water Supply & Sewage (MWSSB)',
      duplicateScore: 0,
      boundingBoxes: [
        { x: 20, y: 30, width: 55, height: 45, label: 'Open Drain (99.1%)', confidence: 99.1 }
      ],
      summary: 'Immediate pedestrian safety hazard verified by CivicAI Emergency Neural Engine.',
      riskAlert: 'SOS Rapid Emergency Alert triggered: Barricade team en route.'
    },
    assignedOfficer: MOCK_OFFICERS[2],
    citizenId: 'usr_101',
    citizenName: 'Alex Morgan',
    citizenAvatar: DEFAULT_AVATAR_USER,
    upvotes: 67,
    comments: [],
    timeline: [],
    createdAt: '2026-08-05T06:30:00Z',
    updatedAt: '2026-08-05T06:40:00Z',
    verificationScore: 98,
    isEmergency: true
  },
  {
    id: 'ISS-2026-8905',
    title: 'Fallen Heavy Tree Trunk & Branch Roadway Obstruction',
    description: 'Large tree limb collapsed across building roof structure and sidewalk causing blockage after heavy storm.',
    category: 'fallen_tree',
    severity: 'high',
    priority: 'P2',
    status: 'assigned',
    department: 'Parks & Forestry Department',
    ward: 'Ward 82 - Anna Nagar',
    address: '450 2nd Avenue, Anna Nagar East, Ward 82',
    lat: 13.0828,
    lng: 80.2056,
    photoUrl: SAMPLE_IMAGES.fallen_tree,
    aiDetection: {
      detectedIssue: 'Fallen Tree Roadway Obstruction',
      category: 'fallen_tree',
      confidenceScore: 97.6,
      severity: 'high',
      priority: 'P2',
      estimatedCost: 3500,
      estimatedResolutionHours: 6,
      suggestedDepartment: 'Parks & Forestry Department',
      duplicateScore: 0,
      boundingBoxes: [
        { x: 15, y: 20, width: 70, height: 50, label: 'Fallen Tree (97.6%)', confidence: 97.6 }
      ],
      summary: 'Pixel Computer Vision (97.6% confidence) detected severe fallen tree trunk and foliage structure blocking access. Forestry chainsaw crew assigned.'
    },
    assignedOfficer: MOCK_OFFICERS[0],
    citizenId: 'usr_101',
    citizenName: 'Alex Morgan',
    citizenAvatar: DEFAULT_AVATAR_USER,
    upvotes: 19,
    comments: [],
    timeline: [],
    createdAt: '2026-08-05T10:15:00Z',
    updatedAt: '2026-08-05T10:20:00Z',
    verificationScore: 96
  },
  {
    id: 'ISS-2026-8906',
    title: 'Exposed High-Voltage Junction Box & Sparking Wires',
    description: 'Transformer box door damaged with exposed energized cables near main bus stop.',
    category: 'electrical_hazard',
    severity: 'high',
    priority: 'P1',
    status: 'resolved',
    department: 'Electricity & Lighting (TANGEDCO)',
    ward: 'Ward 48 - Ambattur',
    address: '109 Ambattur Industrial Estate',
    lat: 13.0982,
    lng: 80.1623,
    photoUrl: SAMPLE_IMAGES.electrical_hazard,
    aiDetection: {
      detectedIssue: 'Exposed Electrical Junction',
      category: 'electrical_hazard',
      confidenceScore: 98.9,
      severity: 'high',
      priority: 'P1',
      estimatedCost: 2100,
      estimatedResolutionHours: 3,
      suggestedDepartment: 'Electricity & Lighting (TANGEDCO)',
      duplicateScore: 0,
      boundingBoxes: [],
      summary: 'High voltage electrical hazard verified.'
    },
    assignedOfficer: MOCK_OFFICERS[3],
    citizenId: 'usr_101',
    citizenName: 'Alex Morgan',
    citizenAvatar: DEFAULT_AVATAR_USER,
    upvotes: 42,
    comments: [],
    timeline: [],
    createdAt: '2026-08-04T11:00:00Z',
    updatedAt: '2026-08-04T14:00:00Z',
    verificationScore: 99
  },
  {
    id: 'ISS-2026-8907',
    title: 'Malfunctioning Traffic Signal Light Cluster',
    description: 'Four-way intersection traffic light failing to cycle, causing bottleneck traffic congestion.',
    category: 'traffic_signal',
    severity: 'medium',
    priority: 'P2',
    status: 'resolved',
    department: 'Traffic & Transport',
    ward: 'Ward 34 - Mylapore',
    address: 'RK Mutt Road Junction',
    lat: 13.0334,
    lng: 80.2678,
    photoUrl: SAMPLE_IMAGES.pothole,
    aiDetection: {
      detectedIssue: 'Traffic Signal Control Failure',
      category: 'traffic_signal',
      confidenceScore: 94.2,
      severity: 'medium',
      priority: 'P2',
      estimatedCost: 1800,
      estimatedResolutionHours: 4,
      suggestedDepartment: 'Traffic & Transport',
      duplicateScore: 0,
      boundingBoxes: [],
      summary: 'Traffic control board failure.'
    },
    assignedOfficer: MOCK_OFFICERS[0],
    citizenId: 'usr_101',
    citizenName: 'Alex Morgan',
    citizenAvatar: DEFAULT_AVATAR_USER,
    upvotes: 28,
    comments: [],
    timeline: [],
    createdAt: '2026-08-03T15:20:00Z',
    updatedAt: '2026-08-03T18:30:00Z',
    verificationScore: 94
  }
];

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
