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
  officers: [],
  committeeMembers: [],
  contacts: {
    email: 'pupmbjiecep@gmail.com',
    facebook: 'Junior Institute of Electronics Engineers of the Philippines - PUP MC',
    facebookUrl: 'https://facebook.com',
    instagram: 'JIECEP - PUPMC',
    instagramUrl: 'https://instagram.com',
  },
};
