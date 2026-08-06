export type PortalView =
  | 'landing'
  | 'auth'
  // Citizen views
  | 'citizen_dashboard'
  | 'citizen_report'
  | 'citizen_my_reports'
  | 'citizen_map'
  | 'citizen_rewards'
  | 'citizen_ai_assistant'
  | 'citizen_notifications'
  | 'citizen_profile'
  // Admin views
  | 'admin_dashboard'
  | 'admin_complaints'
  | 'admin_map'
  | 'admin_emergency'
  | 'admin_analytics'
  | 'admin_departments'
  | 'admin_announcements'
  | 'admin_users'
  | 'admin_settings';

export type UserRole = 'citizen' | 'officer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  ward?: string;
  department?: string;
  employeeId?: string;
  designation?: string;
  trustScore: number;
  badge: string;
  reportsSubmitted: number;
  reportsResolved: number;
  rewardPoints: number;
}

export type IssueCategory =
  | 'pothole'
  | 'garbage'
  | 'water_leak'
  | 'streetlight'
  | 'manhole'
  | 'traffic_signal'
  | 'drainage'
  | 'fallen_tree'
  | 'electrical_hazard';

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type PriorityLevel = 'P1' | 'P2' | 'P3' | 'P4';
export type IssueStatus = 'submitted' | 'verified' | 'assigned' | 'in_progress' | 'resolved' | 'rejected';

export interface BoundingBox {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width: number;
  height: number;
  label: string;
  confidence: number;
}

export interface AIDetectionResult {
  detectedIssue: string;
  category: IssueCategory;
  confidenceScore: number; // e.g. 96.4
  severity: SeverityLevel;
  priority: PriorityLevel;
  estimatedCost: number; // in INR ₹
  estimatedResolutionHours: number;
  suggestedDepartment: string;
  duplicateScore: number; // 0 - 100 percentage match
  matchedDuplicateId?: string;
  boundingBoxes: BoundingBox[];
  summary: string;
  riskAlert?: string;
}

export interface TimelineEvent {
  id: string;
  status: IssueStatus;
  title: string;
  description: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
}

export interface Officer {
  id: string;
  name: string;
  department: string;
  ward: string;
  phone: string;
  avatar: string;
  activeTasks: number;
  rating: number;
}

export interface IssueComment {
  id: string;
  authorName: string;
  authorRole: UserRole;
  avatar: string;
  text: string;
  timestamp: string;
  isInternal?: boolean;
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  severity: SeverityLevel;
  priority: PriorityLevel;
  status: IssueStatus;
  department: string;
  ward: string;
  address: string;
  lat: number;
  lng: number;
  photoUrl: string;
  beforeAfterPhotoUrl?: string;
  aiDetection?: AIDetectionResult;
  assignedOfficer?: Officer;
  citizenId: string;
  citizenName: string;
  citizenAvatar: string;
  isAnonymous?: boolean;
  upvotes: number;
  upvotedByMe?: boolean;
  comments: IssueComment[];
  timeline: TimelineEvent[];
  createdAt: string;
  updatedAt: string;
  verificationScore?: number;
  isEmergency?: boolean;
  progressPercentage?: number;
}

export interface EmergencyAlert {
  id: string;
  title: string;
  category: IssueCategory;
  location: string;
  ward: string;
  severity: 'critical';
  timeElapsedSeconds: number;
  dispatchStatus: 'pending' | 'dispatched' | 'on_site' | 'contained';
  assignedTeam: string;
  contactNumber: string;
  lat: number;
  lng: number;
}

export interface DepartmentStat {
  id: string;
  name: string;
  icon: string;
  totalComplaints: number;
  resolvedComplaints: number;
  pendingWork: number;
  avgResponseHours: number;
  satisfactionRate: number;
  headOfficer: string;
  color: string;
}

export interface Announcement {
  id: string;
  title: string;
  category: 'maintenance' | 'emergency' | 'road_closure' | 'water_shutdown' | 'public_notice';
  message: string;
  department: string;
  affectedWards: string[];
  date: string;
  priority: 'low' | 'medium' | 'high';
  active: boolean;
}

export interface LeaderboardUser {
  rank: number;
  name: string;
  avatar: string;
  points: number;
  badge: string;
  reportsCount: number;
  verifiedCount: number;
  ward: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'status_update' | 'officer_comment' | 'emergency' | 'reward' | 'announcement';
  issueId?: string;
}
