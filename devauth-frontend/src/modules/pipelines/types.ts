// src/modules/pipelines/types.ts

export interface Pipeline {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PipelineStage {
  id: string;
  pipelineId: string;
  name: string;
  order: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PipelineCandidate {
  id: string;
  pipelineId: string;
  candidateId: string;
  stageId: string;
  addedBy: string;
  addedAt: string;
  movedAt?: string;
}

export interface CreatePipelineInput {
  organizationId: string;
  name: string;
  description?: string;
  createdBy: string;
}

export interface UpdatePipelineInput {
  name?: string;
  description?: string;
}

export interface CreatePipelineStageInput {
  pipelineId: string;
  name: string;
  order: number;
  description?: string;
}

export interface UpdatePipelineStageInput {
  name?: string;
  order?: number;
  description?: string;
}

export interface AddCandidateToPipelineInput {
  pipelineId: string;
  candidateId: string;
  addedBy: string;
  stageId?: string;
}

export interface MoveCandidateStageInput {
  stageId: string;
}

export interface PipelineWithStages extends Pipeline {
  stages: PipelineStage[];
}

export interface PipelineWithCandidates extends Pipeline {
  candidates: PipelineCandidate[];
}

export interface PipelineListResponse {
  success: boolean;
  data: Pipeline[];
  count: number;
}

export interface PipelineResponse {
  success: boolean;
  data: Pipeline;
}

export interface PipelineStageListResponse {
  success: boolean;
  data: PipelineStage[];
  count: number;
}

export interface PipelineStageResponse {
  success: boolean;
  data: PipelineStage;
}

export interface PipelineCandidateListResponse {
  success: boolean;
  data: PipelineCandidate[];
  count: number;
}

export interface PipelineCandidateResponse {
  success: boolean;
  data: PipelineCandidate;
}