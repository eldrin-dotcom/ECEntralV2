/* ── Shared Types ──────────────────────────────── */

export interface Announcement {
  id: string;
  title: string;
  description: string;
  content: string;
  category: AnnouncementCategory;
  coverImage?: string;
  publishedAt: string;
  featured: boolean;
  status: ContentStatus;
}

export type AnnouncementCategory =
  | "announcement"
  | "event"
  | "academic"
  | "organization"
  | "important";

export type ContentStatus = "draft" | "published" | "archived";

export interface SocialPost {
  id: string;
  platform: "facebook" | "instagram";
  postUrl: string;
  title: string;
  caption: string;
  thumbnail?: string;
  postedAt: string;
  featured: boolean;
}

export interface Material {
  id: string;
  title: string;
  course: string;
  year: YearLevel;
  category: MaterialCategory;
  description: string;
  fileType: FileType;
  driveUrl: string;
  driveFileId?: string;
  thumbnail?: string;
  addedAt: string;
  status: ContentStatus;
}

export type YearLevel = "1st Year" | "2nd Year" | "3rd Year" | "4th Year";

export type MaterialCategory =
  | "reviewer"
  | "lecture-notes"
  | "laboratory"
  | "reference"
  | "other";

export type FileType = "pdf" | "ppt" | "pptx" | "doc" | "docx" | "other";

export interface ECEshareItem {
  id: string;
  name: string;
  description: string;
  image?: string;
  totalQuantity: number;
  borrowedQuantity: number;
  category: ECEshareCategory;
  borrowFormUrl?: string;
  returnFormUrl?: string;
  status: ContentStatus;
}

export type ECEshareCategory =
  | "calculator"
  | "arduino"
  | "breadboard"
  | "multimeter"
  | "components"
  | "other";

export interface TransparencyDocument {
  id: string;
  title: string;
  category: TransparencyCategory;
  description: string;
  date: string;
  driveUrl: string;
  fileType: FileType;
  status: ContentStatus;
}

export type TransparencyCategory =
  | "financial"
  | "accomplishment"
  | "project"
  | "organization"
  | "previous";

export interface Officer {
  id: string;
  name: string;
  position: string;
  unit: OfficerUnit;
  photo?: string;
  bio?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    email?: string;
  };
  displayOrder: number;
}

export type OfficerUnit = "executive" | "ic-unit";

export interface SiteSettings {
  organizationName: string;
  logoUrl?: string;
  primaryContact: string;
  facebookUrl: string;
  instagramUrl: string;
  discordUrl: string;
  email: string;
  academicYear: string;
  aboutDescription: string;
  vision: string;
  mission: string;
  heroImage?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  userId: string;
  createdAt: string;
}

export interface BorrowTransaction {
  id: string;
  itemId: string;
  borrowerName: string;
  borrowDate: string;
  returnDate?: string;
  status: "borrowed" | "returned" | "overdue";
}

/* ── Utility Types ─────────────────────────────── */

export type WithTimestamps<T> = T & {
  createdAt: string;
  updatedAt: string;
};

/** Compute the availability count for an ECEshare item */
export function getAvailableQuantity(item: ECEshareItem): number {
  return Math.max(0, item.totalQuantity - item.borrowedQuantity);
}

/** Check if an ECEshare item is available */
export function isItemAvailable(item: ECEshareItem): boolean {
  return getAvailableQuantity(item) > 0;
}
