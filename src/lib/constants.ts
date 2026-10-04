/** Site-wide constants — single source of truth for branding and navigation. */

export const SITE = {
  name: "ECEntral",
  tagline: "One organization. One profession. One family.",
  description:
    "Your central hub for ECE. Access academic resources, organization updates, ECEshare equipment, and student communities in one place.",
  organization: "JIECEP-PUPMC",
  email: "jiecep.pupmc@gmail.com",
  facebook: "https://www.facebook.com/JIECEP.PUPMC",
  instagram: "https://www.instagram.com/jiecep_pupmc",
  discord: "https://discord.gg/jiecep-pupmc",
} as const;

export const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Transparency", href: "/transparency" },
  { label: "Library", href: "/library" },
  { label: "ECEshare", href: "/eceshare" },
  { label: "Safe Space", href: "/safe-space" },
  { label: "About", href: "/about" },
] as const;

/** Mobile bottom nav — limited to 5 items for thumb-friendly use */
export const MOBILE_NAV_ITEMS = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Library", href: "/library", icon: "library" },
  { label: "ECEshare", href: "/eceshare", icon: "share" },
  { label: "Safe Space", href: "/safe-space", icon: "heart" },
  { label: "More", href: "#", icon: "more" },
] as const;

export const MOBILE_MORE_ITEMS = [
  { label: "Transparency", href: "/transparency" },
  { label: "About Us", href: "/about" },
] as const;

export const YEAR_LEVELS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
] as const;

export const MATERIAL_CATEGORIES = [
  { value: "reviewer", label: "Reviewer" },
  { value: "lecture-notes", label: "Lecture Notes" },
  { value: "laboratory", label: "Laboratory" },
  { value: "reference", label: "Reference" },
  { value: "other", label: "Other" },
] as const;

export const FILE_TYPES = [
  { value: "pdf", label: "PDF" },
  { value: "ppt", label: "PPT" },
  { value: "pptx", label: "PPTX" },
  { value: "doc", label: "DOC" },
  { value: "docx", label: "DOCX" },
  { value: "other", label: "Other" },
] as const;

export const ECESHARE_CATEGORIES = [
  { value: "calculator", label: "Calculator" },
  { value: "arduino", label: "Arduino" },
  { value: "breadboard", label: "Breadboard" },
  { value: "multimeter", label: "Multimeter" },
  { value: "components", label: "Components" },
  { value: "other", label: "Other" },
] as const;
