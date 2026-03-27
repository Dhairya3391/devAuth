// src/modules/candidates/types.ts

export interface Candidate {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  githubUsername?: string;
  linkedinUrl?: string;
  resumeUrl?: string;
  status: 'active' | 'inactive' | 'rejected' | 'hired';
  createdAt: string;
  updatedAt: string;
}

export interface CreateCandidateInput {
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  githubUsername?: string;
  linkedinUrl?: string;
  resumeUrl?: string;
  status?: Candidate['status'];
}

export interface UpdateCandidateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  githubUsername?: string;
  linkedinUrl?: string;
  resumeUrl?: string;
  status?: Candidate['status'];
}

export interface CandidateListResponse {
  success: boolean;
  data: Candidate[];
  count: number;
}

export interface CandidateResponse {
  success: boolean;
  data: Candidate;
}