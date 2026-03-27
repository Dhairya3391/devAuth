// src/modules/pipelines/hooks/usePipelines.ts
import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import type {
  Pipeline,
  PipelineStage,
  PipelineCandidate,
  CreatePipelineInput,
  UpdatePipelineInput,
  CreatePipelineStageInput,
  UpdatePipelineStageInput,
  AddCandidateToPipelineInput,
  MoveCandidateStageInput
} from '../types';

export const usePipelines = (organizationId: string) => {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPipelines = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Pipeline[]>(`/pipelines?organizationId=${organizationId}`);

      if (response.success && response.data) {
        setPipelines(response.data);
        setError(null);
      } else {
        setError(response.error?.message || 'Failed to fetch pipelines');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPipelineById = async (id: string) => {
    try {
      const response = await apiClient.get<Pipeline>(`/pipelines/${id}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch pipeline');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const createPipeline = async (data: CreatePipelineInput) => {
    try {
      const response = await apiClient.post<Pipeline>('/pipelines', data);

      if (response.success && response.data) {
        // Refresh the pipelines list
        await fetchPipelines();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to create pipeline');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const updatePipeline = async (id: string, data: UpdatePipelineInput) => {
    try {
      const response = await apiClient.put<Pipeline>(`/pipelines/${id}`, data);

      if (response.success && response.data) {
        // Refresh the pipelines list
        await fetchPipelines();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to update pipeline');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const deletePipeline = async (id: string) => {
    try {
      const response = await apiClient.delete<{ message: string }>(`/pipelines/${id}`);

      if (response.success) {
        // Refresh the pipelines list
        await fetchPipelines();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to delete pipeline');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Pipeline Stage functions
  const fetchPipelineStages = async (pipelineId: string) => {
    try {
      const response = await apiClient.get<PipelineStage[]>(`/pipelines/${pipelineId}/stages`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch pipeline stages');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const createPipelineStage = async (data: CreatePipelineStageInput) => {
    try {
      const response = await apiClient.post<PipelineStage>(`/pipelines/${data.pipelineId}/stages`, data);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to create pipeline stage');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const updatePipelineStage = async (pipelineId: string, stageId: string, data: UpdatePipelineStageInput) => {
    try {
      const response = await apiClient.put<PipelineStage>(`/pipelines/${pipelineId}/stages/${stageId}`, data);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to update pipeline stage');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const deletePipelineStage = async (pipelineId: string, stageId: string) => {
    try {
      const response = await apiClient.delete<{ message: string }>(`/pipelines/${pipelineId}/stages/${stageId}`);

      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to delete pipeline stage');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Pipeline Candidate functions
  const fetchPipelineCandidates = async (pipelineId: string) => {
    try {
      const response = await apiClient.get<PipelineCandidate[]>(`/pipelines/${pipelineId}/candidates`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch pipeline candidates');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const addCandidateToPipeline = async (data: AddCandidateToPipelineInput) => {
    try {
      const response = await apiClient.post<PipelineCandidate>(`/pipelines/${data.pipelineId}/candidates`, data);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to add candidate to pipeline');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const moveCandidateToStage = async (pipelineId: string, candidateId: string, data: MoveCandidateStageInput) => {
    try {
      const response = await apiClient.put<PipelineCandidate>(`/pipelines/${pipelineId}/candidates/${candidateId}`, data);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to move candidate to stage');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const removeCandidateFromPipeline = async (pipelineId: string, candidateId: string) => {
    try {
      const response = await apiClient.delete<{ message: string }>(`/pipelines/${pipelineId}/candidates/${candidateId}`);

      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to remove candidate from pipeline');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  useEffect(() => {
    if (organizationId) {
      fetchPipelines();
    }
  }, [organizationId]);

  return {
    pipelines,
    loading,
    error,
    fetchPipelines,
    fetchPipelineById,
    createPipeline,
    updatePipeline,
    deletePipeline,
    fetchPipelineStages,
    createPipelineStage,
    updatePipelineStage,
    deletePipelineStage,
    fetchPipelineCandidates,
    addCandidateToPipeline,
    moveCandidateToStage,
    removeCandidateFromPipeline,
  };
};