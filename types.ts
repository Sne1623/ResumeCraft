
export type TemplateType = 'modern' | 'classic' | 'minimal';

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string; // GPA, honors, etc.
}

export interface Project {
  id: string;
  name: string;
  description: string;
  link?: string;
}

export interface ResumeData {
  profilePicture?: string; // Base64 data URL
  targetRole: string;
  industryKeywords: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  projects: Project[];
}

export interface JobMatchResult {
  score: number;
  missingKeywords: string[];
  recommendations: string[];
}

export interface ATSResult {
  score: number;
  issues: string[];
  verdict: string;
}

export enum AIActionType {
  IMPROVE_SUMMARY = 'IMPROVE_SUMMARY',
  IMPROVE_EXPERIENCE = 'IMPROVE_EXPERIENCE',
  SUGGEST_SKILLS = 'SUGGEST_SKILLS',
  FIX_GRAMMAR = 'FIX_GRAMMAR'
}
