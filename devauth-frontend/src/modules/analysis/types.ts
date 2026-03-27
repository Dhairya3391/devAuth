// src/modules/analysis/types.ts

export interface AnalysisResult {
  id: string;
  candidateId: string;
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

export interface CreateAnalysisJobInput {
  candidateId: string;
  repositoryId: string;
  type: string;
  priority?: number;
}

export interface ExecuteAnalysisJobInput {
  // Empty for now, but could include parameters in the future
}

export interface AnalysisResultListResponse {
  success: boolean;
  data: AnalysisResult[];
  count: number;
}

export interface AnalysisResultResponse {
  success: boolean;
  data: AnalysisResult;
}

export interface AnalysisJobStatusResponse {
  success: boolean;
  data: {
    id: string;
    status: AnalysisResult['status'];
    progress: number;
    estimatedCompletion?: string;
    updatedAt: string;
  };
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