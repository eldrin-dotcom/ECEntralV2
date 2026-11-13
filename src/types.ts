export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  category?: string;
  urgent?: boolean;
}

export interface FeatureItem {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  category?: string;
  link?: string;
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
  thumbnailUrl?: string;
}

export interface SubjectGroup {
  code: string;
  name: string;
  yearLevel: YearLevel;
  semester: Semester;
  lessons: LessonItem[];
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
  highlights?: string[];
}

// ---------------------------------------------------------------------------
// ECE-Share Inventory Types
// ---------------------------------------------------------------------------
export type ItemStatus = 'available' | 'borrowed' | 'maintenance';

export interface EceShareItem {
  id: string;
  name: string;
  code: string;
  category: string;
  status: ItemStatus;
  description?: string;
  quantity?: number;
  specs?: string[];
  location?: string;
}

export interface DutyOfficer {
  name: string;
  role: string;
  yearLevel: string;
  dutyDate: string;
  hours: string;
  location: string;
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
}

export interface VentSubmission {
  id: string;
  category: string;
  message: string;
  date: string;
  mood?: string;
}
