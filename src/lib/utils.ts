/** Format a date string for display */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Format a date as relative time (e.g., "2 days ago") */
export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateStr);
}

/** Capitalize first letter */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Join class names, filtering falsy values */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Get file type display label */
export function getFileTypeLabel(fileType: string): string {
  const map: Record<string, string> = {
    pdf: "PDF",
    ppt: "PPT",
    pptx: "PPTX",
    doc: "DOC",
    docx: "DOCX",
    other: "FILE",
  };
  return map[fileType] ?? fileType.toUpperCase();
}

/** Get file type color class */
export function getFileTypeColor(fileType: string): string {
  const map: Record<string, string> = {
    pdf: "bg-danger-50 text-danger-600",
    ppt: "bg-warning-50 text-warning-600",
    pptx: "bg-warning-50 text-warning-600",
    doc: "bg-brand-50 text-brand-600",
    docx: "bg-brand-50 text-brand-600",
    other: "bg-slate-100 text-slate-600",
  };
  return map[fileType] ?? "bg-slate-100 text-slate-600";
}

/** Get category display label */
export function getCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    announcement: "Announcement",
    event: "Event",
    academic: "Academic",
    organization: "Organization",
    important: "Important",
    reviewer: "Reviewer",
    "lecture-notes": "Lecture Notes",
    laboratory: "Laboratory",
    reference: "Reference",
    financial: "Financial Report",
    accomplishment: "Accomplishment Report",
    project: "Project Report",
    previous: "Previous Report",
    calculator: "Calculator",
    arduino: "Arduino",
    breadboard: "Breadboard",
    multimeter: "Multimeter",
    components: "Components",
    other: "Other",
  };
  return map[category] ?? capitalize(category.replace(/-/g, " "));
}

/** Get announcement category color */
export function getAnnouncementCategoryColor(category: string): string {
  const map: Record<string, string> = {
    announcement: "bg-brand-50 text-brand-700 border-brand-200",
    event: "bg-accent-50 text-accent-700 border-accent-200",
    academic: "bg-success-50 text-success-700 border-success-100",
    organization: "bg-slate-100 text-slate-700 border-slate-200",
    important: "bg-danger-50 text-danger-700 border-danger-100",
  };
  return map[category] ?? "bg-slate-100 text-slate-700 border-slate-200";
}

/** Get transparency category color */
export function getTransparencyCategoryColor(category: string): string {
  const map: Record<string, string> = {
    financial: "bg-success-50 text-success-700",
    accomplishment: "bg-brand-50 text-brand-700",
    project: "bg-accent-50 text-accent-700",
    organization: "bg-slate-100 text-slate-700",
    previous: "bg-warning-50 text-warning-700",
  };
  return map[category] ?? "bg-slate-100 text-slate-700";
}

/** Truncate text with ellipsis */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

/** Current academic year (dynamic) */
export function getCurrentAcademicYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  // Philippine academic year typically starts in August
  if (month >= 8) return `${year}–${year + 1}`;
  return `${year - 1}–${year}`;
}
