
export interface UserContact {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  briefBio?: string;
}

export interface AnalysisResult {
  score: number;
  matchPercentage: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  missingKeywords: string[];
  recommendation: string;
  clarificationNeeded?: string[]; // AI asks questions for vague experience
  detailedGapAnalysis: {
    skill: string;
    impact: "High" | "Medium" | "Low";
    fix: string;
  }[];
  categoryScores: {
    technical: number;
    experience: number;
    education: number;
    softSkills: number;
  };
  atsCheck: {
    score: number;
    issues: string[];
  };
}

export interface RewrittenResume {
  summary: string;
  experience: {
    title: string;
    company: string;
    period: string;
    bullets: string[];
    rewrittenBullets: string[];
  }[];
  skills: string[];
}

export interface ParsedCV {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    portfolio?: string;
  };
  summary: string;
  experience: {
    jobTitle: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    highlights: string[];
  }[];
  education: {
    degree: string;
    institution: string;
    location: string;
    completionDate: string;
  }[];
  skills: {
    category: string;
    items: string[];
  }[];
  certifications: string[];
  languages: string[];
}

export interface ParsedJD {
  title: string;
  company: string;
  location: string;
  experienceLevel: string;
  requiredSkills: string[];
  preferredSkills: string[];
  responsibilities: string[];
  atsKeywords: string[];
  summary: string;
}

export interface CoverLetter {
  content: string;
}

export type AppState = 'input' | 'analyzing' | 'result';

export interface FormData {
  resumeText: string;
  jobDescription: string;
}
