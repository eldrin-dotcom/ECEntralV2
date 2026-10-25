export interface OfficerItem {
  id: string;
  name: string;
  position: string;
  imageUrl?: string;
}

export interface CommitteeItem {
  id: string;
  name: string;
  committee: string;
  imageUrl?: string;
}

export interface AboutContent {
  orgNameLine1: string;
  orgHighlight: string;
  orgChapter: string;
  motto: string;
  mission: string;
  vision: string;
  officersTerm: string;
  committeeTerm: string;
  officers: OfficerItem[];
  committeeMembers: CommitteeItem[];
  contacts: {
    email: string;
    facebook: string;
    facebookUrl: string;
    instagram: string;
    instagramUrl: string;
  };
}

export const ABOUT_DATA: AboutContent = {
  orgNameLine1: 'JUNIOR INSTITUTE OF',
  orgHighlight: 'ELECTRONICS ENGINEERS',
  orgChapter: 'OF THE PHILIPPINES-PUPMC',
  motto: 'ONE ORGANIZATION. ONE PROFESSION. ONE FAMILY',
  mission:
    'To become a vital organization that will meet the responsive and inquisitive needs of every student taking up the field of Electronics Engineering and maintain the value of education to the fullest for the needs of society and involvement in it.',
  vision:
    'The JUNIOR INSTITUTE OF ELECTRONICS ENGINEERS OF THE PHILIPPINES (JIECEP) is an official academic organization of POLYTECHNIC UNIVERSITY OF THE PHILIPPINES - Maragondon Campus (PUP-MC) that acts as the innovative domicile of every student of this field; to elate, to uplift, and to develop skills for future endeavors leading achievements to the related fields/career through quality experiences and education.',
  officersTerm: 'A.Y. 2026-2027',
  committeeTerm: 'A.Y. 2026-2027',
  officers: [
    { id: 'off-1', name: 'NAME', position: 'President', imageUrl: '/LogoJIECEP.png' },
    { id: 'off-2', name: 'NAME', position: 'VP Internal', imageUrl: '/LogoJIECEP.png' },
    { id: 'off-3', name: 'NAME', position: 'VP External', imageUrl: '/LogoJIECEP.png' },
    { id: 'off-4', name: 'NAME', position: 'Secretary', imageUrl: '/LogoJIECEP.png' },
    { id: 'off-5', name: 'NAME', position: 'Treasurer', imageUrl: '/LogoJIECEP.png' },
    { id: 'off-6', name: 'NAME', position: 'Auditor', imageUrl: '/LogoJIECEP.png' },
    { id: 'off-7', name: 'NAME', position: 'P.R.O.', imageUrl: '/LogoJIECEP.png' },
    { id: 'off-8', name: 'NAME', position: 'Business Manager', imageUrl: '/LogoJIECEP.png' },
  ],
  committeeMembers: [
    { id: 'com-1', name: 'NAME', committee: 'Technical & Robotics', imageUrl: '/LogoJIECEP.png' },
    { id: 'com-2', name: 'NAME', committee: 'Creatives & Media', imageUrl: '/LogoJIECEP.png' },
    { id: 'com-3', name: 'NAME', committee: 'Logistics & Ops', imageUrl: '/LogoJIECEP.png' },
    { id: 'com-4', name: 'NAME', committee: 'Student Welfare', imageUrl: '/LogoJIECEP.png' },
    { id: 'com-5', name: 'NAME', committee: 'Academic Affairs', imageUrl: '/LogoJIECEP.png' },
    { id: 'com-6', name: 'NAME', committee: 'Research & Dev', imageUrl: '/LogoJIECEP.png' },
    { id: 'com-7', name: 'NAME', committee: 'Community Outreach', imageUrl: '/LogoJIECEP.png' },
    { id: 'com-8', name: 'NAME', committee: 'Sponsorships', imageUrl: '/LogoJIECEP.png' },
  ],
  contacts: {
    email: 'pupmbjiecep@gmail.com',
    facebook: 'Junior Institute of Electronics Engineers of the Philippines - PUP MC',
    facebookUrl: 'https://facebook.com',
    instagram: 'JIECEP - PUPMC',
    instagramUrl: 'https://instagram.com',
  },
};
