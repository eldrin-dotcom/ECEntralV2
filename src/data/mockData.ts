import type { Announcement, FeatureItem } from '../types';

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'GENERAL ASSEMBLY 2026: CONNECT, INNOVATE, LEAD',
    content: 'Calling all PUP Electronics Engineering students! Join us this Friday at the CEA Amphitheater for our annual orientation, organization roadmap, and officer election announcements.',
    date: 'OCTOBER 28, 2026',
    category: 'General',
    urgent: true,
  },
  {
    id: 'ann-2',
    title: 'ECE BOARD EXAM COMPREHENSIVE REVIEW SERIES',
    content: 'Free mock board review sessions and diagnostic examinations for graduating batches are now open for registration. Secure your slot at the ECentral Library tab.',
    date: 'NOVEMBER 02, 2026',
    category: 'Academics',
  },
  {
    id: 'ann-3',
    title: 'TRANSPARENCE MID-TERM FINANCIAL REPORT RELEASED',
    content: 'In accordance with our commitment to integrity and student trust, the Q3 financial audit and committee project expenditures are now publicly available under TransparEnCE.',
    date: 'OCTOBER 20, 2026',
    category: 'Transparency',
  },
  {
    id: 'ann-4',
    title: 'SAFE SPAECE: MENTAL HEALTH CHECK-IN & GRIEVANCE DESK',
    content: 'Midterm stress? Our Safe SpaECE confidential consultation form and peer support network are open 24/7 for all ECE students needing academic or emotional backing.',
    date: 'OCTOBER 15, 2026',
    category: 'Student Welfare',
  },
];

export const INITIAL_FEATURES: FeatureItem[] = [
  {
    id: 'feat-1',
    title: 'CIRCUIT DESIGN & PCB WORKSHOP',
    content: 'Hands-on practical training on KiCad and high-speed PCB prototyping facilitated by industry alumnus and senior innovators.',
    category: 'Technical Workshop',
  },
  {
    id: 'feat-2',
    title: 'JIECEP NATIONAL CONVENTION',
    content: 'Delegates from PUP Maragondon Campus represent the university in robotics, communications research, and quiz bowl showdowns.',
    category: 'Competition',
  },
  {
    id: 'feat-3',
    title: 'COMMUNITY OUTREACH: LIGHT FOR ALL',
    content: 'Electronics engineering students deploying solar power backup kits and STEM electronics kits for community partner schools.',
    category: 'Advocacy',
  },
  {
    id: 'feat-4',
    title: 'INDUSTRY LINKAGE & OJT SUMMIT',
    content: 'Exclusive company talk and pre-employment networking with top semiconductor, telecommunications, and IoT tech firms.',
    category: 'Career',
  },
];
