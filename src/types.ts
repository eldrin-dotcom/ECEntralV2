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
