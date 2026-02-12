
export type UserRole = 'admin' | 'contributor' | 'expert' | 'subscriber' | 'guest';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  followers: number;
  profileImageUrl?: string;
  backgroundImageUrl?: string;
  // Expert specific fields
  expertiseField?: string;
  socialLink?: string;
  isVerified?: boolean;
  idVerificationUrl?: string; // Placeholder for identity verification document
}

export interface Article {
  id: string;
  title: string;
  content: string;
  tags: string[];
  likes: number;
  hearts: number;
  authorId: string;
  authorName: string;
  createdAt: string;
  isConsultation: boolean;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
}

export interface TaggingResult {
  tags: string[];
  highlights: {
    text: string;
    topic: string;
  }[];
}

export enum Page {
  Home = 'home',
  Articles = 'articles',
  Consultations = 'consultations',
  About = 'about',
  Terms = 'terms',
  Pricing = 'pricing',
  Admin = 'admin',
  Login = 'login',
  Profile = 'profile',
  ExpertRegister = 'expert-register',
  ExpertHub = 'expert-hub'
}

export interface SiteConfig {
  siteName: string;
  primaryColor: string;
  maintenanceMode: boolean;
  allowPublicPosting: boolean;
  featuredArticleId?: string;
  featuredConsultationId?: string;
}
