import type { SafeSpaceCategory, VentSubmission } from '../types';

export const SAFE_SPACE_CHANNELS: SafeSpaceCategory[] = [
  {
    id: 'channel-google-form',
    title: 'GOOGLE FORM',
    description: 'Submit a concern or suggestion through a structured form.',
    iconName: 'FileEdit',
    actionText: 'SUBMIT A CONCERN',
    type: 'google-form',
  },
  {
    id: 'channel-ngl-anonymous',
    title: 'NGL - ANONYMOUS',
    description: 'Vent out or share your thoughts, anonymously.',
    iconName: 'MessageSquareText',
    actionText: 'SEND ANONYMOUSLY',
    type: 'ngl-anonymous',
  },
  {
    id: 'channel-fb-page',
    title: 'JIECEP FB PAGE',
    description: 'Reach out directly for follow-ups, inquiries, or assistance.',
    iconName: 'Facebook',
    actionText: 'MESSAGE JIECEP',
    type: 'facebook',
  },
];

export const INITIAL_VENT_MESSAGES: VentSubmission[] = [
  {
    id: 'vent-1',
    category: 'Academic Stress',
    message: 'To everyone grinding for Signals & Electromagnetics midterms tonight: please don’t forget to drink water and take 10-minute breathers. We will get that degree together!',
    date: '2 hours ago',
    mood: 'Encouraging',
  },
  {
    id: 'vent-2',
    category: 'Facility Suggestion',
    message: 'Can we request an extra soldering exhaust fan in Lab 302? The ventilation gets stuffy during 5-hour continuous breadboarding classes.',
    date: 'Yesterday',
    mood: 'Constructive',
  },
  {
    id: 'vent-3',
    category: 'Peer Encouragement',
    message: 'Shoutout to the 3rd year seniors who patiently explained BJT small-signal models to us sophomores during the peer tutoring session! Big help for our quiz.',
    date: '2 days ago',
    mood: 'Grateful',
  },
];
