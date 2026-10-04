/**
 * Mock data for development — replace with Supabase queries when credentials are available.
 * All data uses realistic content relevant to JIECEP-PUPMC and ECE students.
 */

import type {
  Announcement,
  SocialPost,
  Material,
  ECEshareItem,
  TransparencyDocument,
  Officer,
  SiteSettings,
} from "./types";

/* ── Announcements ─────────────────────────────── */

export const mockAnnouncements: Announcement[] = [
  {
    id: "a1",
    title: "General Assembly — 2nd Semester Kickoff",
    description:
      "All ECE students are invited to the JIECEP-PUPMC General Assembly. Attendance is required for all bonafide members.",
    content: "Join us for our 2nd Semester General Assembly...",
    category: "event",
    publishedAt: "2026-09-25T10:00:00Z",
    featured: true,
    status: "published",
  },
  {
    id: "a2",
    title: "ECE Board Exam Review Sessions",
    description:
      "Free review sessions for graduating ECE students preparing for the October board exam. Covering Mathematics, Electronics, and EST.",
    content: "JIECEP-PUPMC is offering free board exam review sessions...",
    category: "academic",
    publishedAt: "2026-09-22T08:00:00Z",
    featured: true,
    status: "published",
  },
  {
    id: "a3",
    title: "ECEshare: New Arduino Kits Available",
    description:
      "We've added 10 new Arduino Starter Kits to ECEshare. Perfect for your microprocessor and embedded systems projects.",
    content: "Good news! ECEshare now has 10 new Arduino Starter Kits...",
    category: "announcement",
    publishedAt: "2026-09-20T14:00:00Z",
    featured: false,
    status: "published",
  },
  {
    id: "a4",
    title: "Midterm Exam Study Guide Available",
    description:
      "Comprehensive study guides for Signals & Systems and Digital Electronics have been uploaded to the ECEntral Library.",
    content: "Prepare for midterms with our new study guides...",
    category: "academic",
    publishedAt: "2026-09-18T09:00:00Z",
    featured: false,
    status: "published",
  },
  {
    id: "a5",
    title: "JIECEP National Convention 2026",
    description:
      "The JIECEP National Convention is happening this November. Register through the organization for discounted rates.",
    content: "The annual JIECEP National Convention...",
    category: "important",
    publishedAt: "2026-09-15T12:00:00Z",
    featured: true,
    status: "published",
  },
];

/* ── Social Posts ───────────────────────────────── */

export const mockSocialPosts: SocialPost[] = [
  {
    id: "sp1",
    platform: "facebook",
    postUrl: "https://www.facebook.com/JIECEP.PUPMC/posts/example1",
    title: "General Assembly Highlights",
    caption:
      "Thank you to everyone who attended our 1st Semester General Assembly! Here are the highlights from the event. 🎓⚡",
    thumbnail: "",
    postedAt: "2026-09-24T16:00:00Z",
    featured: true,
  },
  {
    id: "sp2",
    platform: "instagram",
    postUrl: "https://www.instagram.com/p/example1",
    title: "Board Exam Passers — Congratulations!",
    caption:
      "Congratulations to our ECE Board Exam passers! You make JIECEP-PUPMC proud. 🏆",
    thumbnail: "",
    postedAt: "2026-09-20T12:00:00Z",
    featured: true,
  },
  {
    id: "sp3",
    platform: "facebook",
    postUrl: "https://www.facebook.com/JIECEP.PUPMC/posts/example2",
    title: "ECE Week 2026 Announcement",
    caption:
      "ECE Week is coming! Stay tuned for competitions, workshops, and exciting activities. ⚡🔧",
    thumbnail: "",
    postedAt: "2026-09-18T10:00:00Z",
    featured: true,
  },
];

/* ── Library Materials ─────────────────────────── */

export const mockMaterials: Material[] = [
  {
    id: "m1",
    title: "Differential Equations Reviewer",
    course: "MATH 201",
    year: "2nd Year",
    category: "reviewer",
    description:
      "Comprehensive reviewer covering first-order ODEs, second-order ODEs, Laplace transforms, and series solutions.",
    fileType: "pdf",
    driveUrl: "https://drive.google.com/file/d/example1",
    addedAt: "2026-09-20T08:00:00Z",
    status: "published",
  },
  {
    id: "m2",
    title: "Signals and Systems Lecture Notes",
    course: "ECE 301",
    year: "3rd Year",
    category: "lecture-notes",
    description:
      "Complete lecture notes on continuous and discrete-time signals, Fourier analysis, and system properties.",
    fileType: "pdf",
    driveUrl: "https://drive.google.com/file/d/example2",
    addedAt: "2026-09-18T10:00:00Z",
    status: "published",
  },
  {
    id: "m3",
    title: "Digital Electronics Lab Manual",
    course: "ECE 205",
    year: "2nd Year",
    category: "laboratory",
    description:
      "Step-by-step laboratory experiments for combinational and sequential logic circuits using Logisim and physical breadboards.",
    fileType: "pdf",
    driveUrl: "https://drive.google.com/file/d/example3",
    addedAt: "2026-09-15T14:00:00Z",
    status: "published",
  },
  {
    id: "m4",
    title: "Circuit Analysis I — Presentation Slides",
    course: "ECE 101",
    year: "1st Year",
    category: "lecture-notes",
    description:
      "Slides covering Ohm's Law, Kirchhoff's laws, mesh and nodal analysis, and Thevenin/Norton equivalents.",
    fileType: "pptx",
    driveUrl: "https://drive.google.com/file/d/example4",
    addedAt: "2026-09-12T09:00:00Z",
    status: "published",
  },
  {
    id: "m5",
    title: "Electromagnetics Reference Guide",
    course: "ECE 302",
    year: "3rd Year",
    category: "reference",
    description:
      "Quick reference for Maxwell's equations, wave propagation, transmission lines, and antenna fundamentals.",
    fileType: "pdf",
    driveUrl: "https://drive.google.com/file/d/example5",
    addedAt: "2026-09-10T11:00:00Z",
    status: "published",
  },
  {
    id: "m6",
    title: "Microprocessor Systems Project Template",
    course: "ECE 401",
    year: "4th Year",
    category: "reference",
    description:
      "Arduino-based project template with documentation guidelines for the Microprocessor Systems course final project.",
    fileType: "docx",
    driveUrl: "https://drive.google.com/file/d/example6",
    addedAt: "2026-09-08T08:00:00Z",
    status: "published",
  },
  {
    id: "m7",
    title: "Probability and Statistics Reviewer",
    course: "MATH 301",
    year: "3rd Year",
    category: "reviewer",
    description:
      "Covers probability distributions, hypothesis testing, regression analysis, and statistical inference for engineers.",
    fileType: "pdf",
    driveUrl: "https://drive.google.com/file/d/example7",
    addedAt: "2026-09-05T10:00:00Z",
    status: "published",
  },
  {
    id: "m8",
    title: "Electronic Devices and Circuits Lab Report Template",
    course: "ECE 202",
    year: "2nd Year",
    category: "laboratory",
    description:
      "Standardized lab report template for diode, BJT, and MOSFET experiments with sample calculations.",
    fileType: "docx",
    driveUrl: "https://drive.google.com/file/d/example8",
    addedAt: "2026-09-03T13:00:00Z",
    status: "published",
  },
];

/* ── ECEshare Items ────────────────────────────── */

export const mockECEshareItems: ECEshareItem[] = [
  {
    id: "e1",
    name: "Arduino UNO R3",
    description:
      "Microcontroller board based on ATmega328P. Ideal for embedded systems projects and prototyping.",
    totalQuantity: 10,
    borrowedQuantity: 3,
    category: "arduino",
    status: "published",
  },
  {
    id: "e2",
    name: "Casio fx-991ES PLUS",
    description:
      "Scientific calculator with 417 functions. Approved for use in ECE board exams.",
    totalQuantity: 5,
    borrowedQuantity: 2,
    category: "calculator",
    status: "published",
  },
  {
    id: "e3",
    name: "Solderless Breadboard (830 points)",
    description:
      "Full-size solderless breadboard for circuit prototyping. Compatible with standard jumper wires.",
    totalQuantity: 15,
    borrowedQuantity: 5,
    category: "breadboard",
    status: "published",
  },
  {
    id: "e4",
    name: "Digital Multimeter (DT830B)",
    description:
      "Basic digital multimeter for measuring voltage, current, and resistance. Includes test leads.",
    totalQuantity: 8,
    borrowedQuantity: 8,
    category: "multimeter",
    status: "published",
  },
  {
    id: "e5",
    name: "Jumper Wire Kit (65pcs)",
    description:
      "Assorted male-to-male breadboard jumper wires in various lengths and colors.",
    totalQuantity: 20,
    borrowedQuantity: 4,
    category: "components",
    status: "published",
  },
  {
    id: "e6",
    name: "Arduino Starter Kit",
    description:
      "Complete kit with Arduino UNO, breadboard, LEDs, resistors, sensors, and project booklet.",
    totalQuantity: 5,
    borrowedQuantity: 1,
    category: "arduino",
    status: "published",
  },
];

/* ── Transparency Documents ────────────────────── */

export const mockTransparencyDocs: TransparencyDocument[] = [
  {
    id: "t1",
    title: "Financial Report — 1st Semester AY 2025–2026",
    category: "financial",
    description:
      "Complete financial statement including income, expenses, and remaining balance for the 1st semester.",
    date: "2026-02-15",
    driveUrl: "https://drive.google.com/file/d/financial1",
    fileType: "pdf",
    status: "published",
  },
  {
    id: "t2",
    title: "Accomplishment Report — AY 2025–2026",
    category: "accomplishment",
    description:
      "Summary of all organization activities, events, and projects completed during the academic year.",
    date: "2026-06-30",
    driveUrl: "https://drive.google.com/file/d/accomplishment1",
    fileType: "pdf",
    status: "published",
  },
  {
    id: "t3",
    title: "ECE Week 2025 Project Report",
    category: "project",
    description:
      "Detailed report on ECE Week 2025 including event documentation, budget, and participant feedback.",
    date: "2025-12-15",
    driveUrl: "https://drive.google.com/file/d/project1",
    fileType: "pdf",
    status: "published",
  },
  {
    id: "t4",
    title: "Organization Constitution and By-Laws",
    category: "organization",
    description:
      "The official JIECEP-PUPMC Constitution and By-Laws, ratified and amended.",
    date: "2024-08-01",
    driveUrl: "https://drive.google.com/file/d/constitution1",
    fileType: "pdf",
    status: "published",
  },
];

/* ── Officers ──────────────────────────────────── */

export const mockOfficers: Officer[] = [
  {
    id: "o1",
    name: "Maria Santos",
    position: "President",
    unit: "executive",
    bio: "4th Year ECE student passionate about embedded systems and organizational leadership.",
    displayOrder: 1,
  },
  {
    id: "o2",
    name: "Juan Dela Cruz",
    position: "Vice President",
    unit: "executive",
    bio: "3rd Year ECE student focused on digital signal processing and event management.",
    displayOrder: 2,
  },
  {
    id: "o3",
    name: "Ana Reyes",
    position: "Secretary",
    unit: "executive",
    displayOrder: 3,
  },
  {
    id: "o4",
    name: "Carlos Garcia",
    position: "Treasurer",
    unit: "executive",
    displayOrder: 4,
  },
  {
    id: "o5",
    name: "Sofia Mendoza",
    position: "Auditor",
    unit: "executive",
    displayOrder: 5,
  },
  {
    id: "o6",
    name: "Miguel Torres",
    position: "P.R.O.",
    unit: "executive",
    displayOrder: 6,
  },
  {
    id: "o7",
    name: "Isabella Cruz",
    position: "IC Unit Head",
    unit: "ic-unit",
    displayOrder: 7,
  },
  {
    id: "o8",
    name: "Rafael Aquino",
    position: "IC Unit Member",
    unit: "ic-unit",
    displayOrder: 8,
  },
  {
    id: "o9",
    name: "Patricia Lim",
    position: "IC Unit Member",
    unit: "ic-unit",
    displayOrder: 9,
  },
];

/* ── Site Settings ─────────────────────────────── */

export const mockSiteSettings: SiteSettings = {
  organizationName: "JIECEP-PUPMC",
  primaryContact: "jiecep.pupmc@gmail.com",
  facebookUrl: "https://www.facebook.com/JIECEP.PUPMC",
  instagramUrl: "https://www.instagram.com/jiecep_pupmc",
  discordUrl: "https://discord.gg/jiecep-pupmc",
  email: "jiecep.pupmc@gmail.com",
  academicYear: "2026–2027",
  aboutDescription:
    "The Junior Institute of Electronics and Communications Engineers of the Philippines — Polytechnic University of the Philippines Manila Campus (JIECEP-PUPMC) is the premier organization for Electronics Engineering students. We foster academic excellence, professional development, and camaraderie among ECE students.",
  vision:
    "To be the leading student organization in shaping globally competitive and socially responsible Electronics Engineers.",
  mission:
    "To provide ECE students with opportunities for academic growth, professional development, and meaningful community engagement through innovative programs, accessible resources, and a supportive organizational culture.",
};
