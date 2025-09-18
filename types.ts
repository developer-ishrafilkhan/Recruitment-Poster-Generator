export interface Job {
  id: number;
  position: string;
  qty: string;
  salary: string;
}

export interface CompanySettings {
  logo: File | null;
  footerLogo: File | null;
  name: string;
  tagline: string;
  address: string;
  contacts: string[];
  website: string;
  emails: string[];
}

export interface PosterContent {
  flag: File | null;
  urgentRequirementText: string;
  companyFor: string;
  interviewType: string;
  interviewDate: string;
  cvContact: string;
  jobs: Job[];
  extraNotes: string[];
}
