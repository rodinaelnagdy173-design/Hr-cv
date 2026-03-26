export interface Profile {
  id: string;
  title: string;
  field: string;
  experience: string;
  skills: string;
  additional: string;
}

export type PipelineStage = 'Applied' | 'Shortlisted' | 'Interview' | 'Offer' | 'Hired';

export interface EvaluationResult {
  id: string;
  profileId: string;
  fileName: string;
  candidateName: string;
  summary: string;
  keySkills: string[];
  yearsOfExperience: string;
  education: string;
  strengths: string[];
  weaknesses: string[];
  growthPotential: string;
  score: number;
  scoreBreakdown?: {
    skills: number;
    experience: number;
    education: number;
  };
  matchPercentage: number;
  reasonForScore: string;
  hiringRecommendation: 'Strong Fit' | 'Potential Fit' | 'Not a Good Fit';
  interviewQuestions: string[];
  interviewCriteria: string[];
  originalText?: string;
  status: 'pending' | 'success' | 'error';
  errorMessage?: string;
  stage: PipelineStage;
  createdAt: string;
}
