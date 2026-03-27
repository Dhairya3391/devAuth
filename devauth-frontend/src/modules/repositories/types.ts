// src/modules/repositories/types.ts

export interface Repository {
  id: string;
  candidateId: string;
  provider: 'github' | 'gitlab' | 'bitbucket';
  providerId: string;
  name: string;
  fullName: string;
  url: string;
  isPrivate: boolean;
  lastAnalyzed?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RepositoryStats {
  totalCommits: number;
  totalFiles: number;
  languages: Record<string, number>;
  lastCommitDate: string;
}

export interface AnalysisJob {
  id: string;
  repositoryId: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  priority: number;
  score?: number;
  summary?: string;
  details?: any;
  createdAt: string;
  updatedAt: string;
}

export interface SyncRepositoriesInput {
  candidateId: string;
  provider: string;
  accessToken: string;
}

export interface AnalyzeRepositoryInput {
  priority?: number;
}

export interface RepositoryListResponse {
  success: boolean;
  data: Repository[];
  count: number;
}

export interface RepositoryResponse {
  success: boolean;
  data: Repository;
}

export interface RepositoryStatsResponse {
  success: boolean;
  data: RepositoryStats;
}

export interface AnalysisJobResponse {
  success: boolean;
  data: AnalysisJob;
}

export interface AnalysisJobListResponse {
  success: boolean;
  data: AnalysisJob[];
  count: number;
}

export interface AnalysisTypesResponse {
  success: boolean;
  data: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  count: number;
}