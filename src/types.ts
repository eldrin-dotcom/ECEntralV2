export interface AnnouncementAuthor {
  name: string;
  email: string;
  avatar?: string;
}

export interface Announcement {
  id: string;
  title: string;
  slug?: string;
  description?: string;
  content: string;
  date: string;
  coverImage?: string;
  category?: string;
  urgent?: boolean;
  status?: 'draft' | 'published';
  author?: AnnouncementAuthor;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
}

export type SocialPlatform = 'facebook' | 'instagram' | 'custom';

export interface FeatureItem {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  category?: string;
  link?: string;
  // Social Media Enhancements
  originalUrl?: string;
  platform?: SocialPlatform;
  postId?: string;
  embedHtml?: string;
  displayTitle?: string;
  caption?: string;
  displayOrder?: number;
  status?: 'draft' | 'published';
  author?: AnnouncementAuthor;
  createdAt?: string;
  updatedAt?: string;
}

export type ThemeMode = 'dark' | 'light';

export type NavTabId =
  | 'home'
  | 'library'
  | 'transparence'
  | 'ece-share'
  | 'safe-spaece'
  | 'about'
  | 'admin';

export interface NavItemConfig {
  id: NavTabId;
  label: string;
  description?: string;
}

// ---------------------------------------------------------------------------
// E-Library Types
// ---------------------------------------------------------------------------
export type YearLevel = 'first' | 'second' | 'third' | 'fourth';
export type Semester = 'first' | 'second';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  fileExtension?: string;
  sizeFormatted?: string;
  sizeBytes?: number;
  webViewLink?: string;
  webContentLink?: string;
  thumbnailLink?: string;
  iconLink?: string;
  lastModified?: string;
}

export interface LibraryFolder {
  id: string;
  driveFolderId: string;
  originalUrl: string;
  displayName: string;
  description?: string;
  subjectCode: string;
  subjectName: string;
  yearLevel: YearLevel;
  semester: Semester;
  displayOrder: number;
  status: 'draft' | 'published';
  lastSyncedAt?: string;
  files: DriveFileItem[];
  author: AnnouncementAuthor;
  createdAt: string;
  updatedAt: string;
}

export interface LessonItem {
  id: string;
  lessonNumber: number;
  title: string;
  subjectCode: string;
  subjectName: string;
  yearLevel: YearLevel;
  semester: Semester;
  description?: string;
  topics?: string[];
  fileSize?: string;
  downloadUrl?: string;
  webViewLink?: string;
  thumbnailUrl?: string;
  driveFileId?: string;
  mimeType?: string;
  fileType?: string;
  driveLink?: string;
  lastSyncedAt?: string;
  driveFolderId?: string;
  driveFiles?: DriveFileItem[];
}

export interface SubjectGroup {
  code: string;
  name: string;
  yearLevel: YearLevel;
  semester: Semester;
  lessons: LessonItem[];
  driveFolder?: LibraryFolder;
}

// ---------------------------------------------------------------------------
// TransparEnCE Report Types
// ---------------------------------------------------------------------------
export type ReportCategory = 'accomplishment' | 'financial';

export interface TransparencyReportItem {
  id: string;
  type: ReportCategory;
  title: string;
  period: string;
  date: string;
  summary: string;
  amount?: string;
  signatories: string[];
  pdfSize?: string;
  pdfUrl?: string;
  highlights?: string[];
  status?: 'draft' | 'published';
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

// ---------------------------------------------------------------------------
// ECE-Share Inventory & Borrow/Return Ledger Types
// ---------------------------------------------------------------------------
export type ItemStatus = 'available' | 'borrowed' | 'maintenance';
export type LoanStatus = 'pending' | 'borrowed' | 'returned' | 'rejected';

export interface EceShareItem {
  id: string;
  name: string;
  code: string;
  category: string;
  status: ItemStatus;
  description?: string;
  quantity?: number;
  availableQuantity?: number;
  specs?: string[];
  location?: string;
  imageUrl?: string;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EceShareLoan {
  id: string;
  itemId: string;
  itemName: string;
  itemCode: string;
  borrowerName: string;
  studentNumber: string;
  borrowerEmail?: string;
  quantity: number;
  purpose?: string;
  expectedReturnDate?: string;
  status: LoanStatus;
  approvedBy?: string;
  borrowedAt?: string;
  returnedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DutyOfficer {
  id?: string;
  name: string;
  role: string;
  yearLevel: string;
  dutyDate: string;
  hours: string;
  location: string;
  isActive?: boolean;
}

// ---------------------------------------------------------------------------
// Safe SpaECE Types
// ---------------------------------------------------------------------------
export interface SafeSpaceCategory {
  id: string;
  title: string;
  description: string;
  iconName: string;
  actionText: string;
  type: 'google-form' | 'ngl-anonymous' | 'facebook';
  linkUrl?: string;
  isActive?: boolean;
  displayOrder?: number;
}

export interface VentSubmission {
  id: string;
  category: string;
  message: string;
  date: string;
  mood?: string;
  status?: 'pending' | 'published' | 'rejected';
  createdAt?: string;
}

// ---------------------------------------------------------------------------
// Organization & Officers Types
// ---------------------------------------------------------------------------
export interface OfficerRecord {
  id: string;
  name: string;
  position: string;
  unit: 'executive' | 'committee';
  committeeName?: string;
  imageUrl?: string;
  term?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface OrgInfoRecord {
  id?: string;
  orgNameLine1: string;
  orgHighlight: string;
  orgChapter: string;
  motto: string;
  mission: string;
  vision: string;
  officersTerm: string;
  committeeTerm: string;
}

// ---------------------------------------------------------------------------
// Website Global Settings Types
// ---------------------------------------------------------------------------
export interface SiteSettings {
  id?: string;
  siteName: string;
  logoUrl: string;
  faviconUrl?: string;
  footerText: string;
  announcementBanner?: string;
  isBannerActive: boolean;
  email: string;
  facebookName: string;
  facebookUrl: string;
  instagramName: string;
  instagramUrl: string;
  borrowFormUrl?: string;
  returnFormUrl?: string;
  safeSpaceFormUrl?: string;
  nglUrl?: string;
  discordUrl?: string;
}

// ---------------------------------------------------------------------------
// Admin Dashboard Types
// ---------------------------------------------------------------------------
export type AdminRoleType = 'super_admin' | 'admin_editor';

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: AdminRoleType;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUser {
  email: string;
  name: string;
  picture?: string;
  role: 'Officer' | 'Head Administrator' | 'super_admin' | 'admin_editor';
}

export interface AdminActivityLog {
  id: string;
  action: 'create' | 'update' | 'publish' | 'unpublish' | 'delete' | 'sync' | 'login';
  module:
    | 'announcements'
    | 'features'
    | 'library'
    | 'transparency'
    | 'ece-share'
    | 'safe-space'
    | 'about'
    | 'settings'
    | 'admins'
    | 'auth';
  targetTitle: string;
  officerName: string;
  officerEmail: string;
  timestamp: string;
}

export interface AdminMetrics {
  announcements: {
    total: number;
    published: number;
    drafts: number;
  };
  features: {
    total: number;
    published: number;
    drafts: number;
    facebook: number;
    instagram: number;
  };
  library: {
    totalFolders: number;
    publishedFolders: number;
    draftFolders: number;
    totalFiles: number;
  };
  transparency?: {
    total: number;
    accomplishments: number;
    financial: number;
  };
  eceShare?: {
    totalItems: number;
    availableItems: number;
    borrowedItems: number;
  };
  recentActivity: AdminActivityLog[];
}
