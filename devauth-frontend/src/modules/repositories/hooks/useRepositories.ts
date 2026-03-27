// src/modules/repositories/hooks/useRepositories.ts
import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import type {
  Repository,
  RepositoryStats,
  AnalysisJob,
  SyncRepositoriesInput,
  AnalyzeRepositoryInput
} from '../types';

export const useRepositories = (candidateId?: string) => {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRepositories = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Repository[]>(`/repositories?candidateId=${candidateId}`);

      if (response.success && response.data) {
        setRepositories(response.data);
        setError(null);
      } else {
        setError(response.error?.message || 'Failed to fetch repositories');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRepositoryById = async (id: string) => {
    try {
      const response = await apiClient.get<Repository>(`/repositories/${id}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch repository');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const syncRepositories = async (data: SyncRepositoriesInput) => {
    try {
      const response = await apiClient.post<{
        syncedRepoIds: string[];
        count: number
      }>('/repositories/sync', data);

      if (response.success && response.data) {
        // Refresh the repositories list
        await fetchRepositories();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to sync repositories');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const analyzeRepository = async (id: string, data: AnalyzeRepositoryInput) => {
    try {
      const response = await apiClient.post<AnalysisJob>(`/repositories/${id}/analyze`, data);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to analyze repository');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const fetchRepositoryStats = async (id: string) => {
    try {
      const response = await apiClient.get<RepositoryStats>(`/repositories/${id}/stats`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch repository stats');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  useEffect(() => {
    if (candidateId) {
      fetchRepositories();
    }
  }, [candidateId]);

  return {
    repositories,
    loading,
    error,
    fetchRepositories,
    fetchRepositoryById,
    syncRepositories,
    analyzeRepository,
    fetchRepositoryStats,
  };
};