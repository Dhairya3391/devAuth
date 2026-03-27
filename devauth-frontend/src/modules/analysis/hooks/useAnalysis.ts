// src/modules/analysis/hooks/useAnalysis.ts
import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import type {
  AnalysisResult,
  CreateAnalysisJobInput,
  ExecuteAnalysisJobInput
} from '../types';

export const useAnalysis = (candidateId?: string, repositoryId?: string) => {
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalysisResults = async () => {
    try {
      setLoading(true);
      let url = '/analysis';
      const params = new URLSearchParams();

      if (candidateId) {
        params.append('candidateId', candidateId);
      }

      if (repositoryId) {
        params.append('repositoryId', repositoryId);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await apiClient.get<AnalysisResult[]>(url);

      if (response.success && response.data) {
        setAnalysisResults(response.data);
        setError(null);
      } else {
        setError(response.error?.message || 'Failed to fetch analysis results');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalysisResultById = async (id: string) => {
    try {
      const response = await apiClient.get<AnalysisResult>(`/analysis/${id}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch analysis result');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const fetchAnalysisTypes = async () => {
    try {
      const response = await apiClient.get<{
        id: string;
        name: string;
        description: string;
      }[]>('/analysis/types');

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch analysis types');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const createAnalysisJob = async (data: CreateAnalysisJobInput) => {
    try {
      const response = await apiClient.post<AnalysisResult>('/analysis', data);

      if (response.success && response.data) {
        // Refresh the analysis results list
        await fetchAnalysisResults();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to create analysis job');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const executeAnalysisJob = async (id: string, data: ExecuteAnalysisJobInput) => {
    try {
      const response = await apiClient.post<AnalysisResult>(`/analysis/${id}/execute`, data);

      if (response.success && response.data) {
        // Refresh the analysis results list
        await fetchAnalysisResults();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to execute analysis job');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const fetchAnalysisJobStatus = async (id: string) => {
    try {
      const response = await apiClient.get<{
        id: string;
        status: AnalysisResult['status'];
        progress: number;
        estimatedCompletion?: string;
        updatedAt: string;
      }>(`/analysis/${id}/status`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch analysis job status');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const cancelAnalysisJob = async (id: string) => {
    try {
      const response = await apiClient.delete<{ message: string }>(`/analysis/${id}`);

      if (response.success) {
        // Refresh the analysis results list
        await fetchAnalysisResults();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to cancel analysis job');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  useEffect(() => {
    if (candidateId || repositoryId) {
      fetchAnalysisResults();
    }
  }, [candidateId, repositoryId]);

  return {
    analysisResults,
    loading,
    error,
    fetchAnalysisResults,
    fetchAnalysisResultById,
    fetchAnalysisTypes,
    createAnalysisJob,
    executeAnalysisJob,
    fetchAnalysisJobStatus,
    cancelAnalysisJob,
  };
};