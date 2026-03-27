// src/modules/candidates/hooks/useCandidates.ts
import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import type { Candidate, CreateCandidateInput, UpdateCandidateInput } from '../types';

export const useCandidates = (organizationId: string) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Candidate[]>(`/candidates?organizationId=${organizationId}`);

      if (response.success && response.data) {
        setCandidates(response.data);
        setError(null);
      } else {
        setError(response.error?.message || 'Failed to fetch candidates');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidateById = async (id: string) => {
    try {
      const response = await apiClient.get<Candidate>(`/candidates/${id}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to fetch candidate');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const createCandidate = async (data: CreateCandidateInput) => {
    try {
      const response = await apiClient.post<Candidate>('/candidates', data);

      if (response.success && response.data) {
        // Refresh the candidates list
        await fetchCandidates();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to create candidate');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const updateCandidate = async (id: string, data: UpdateCandidateInput) => {
    try {
      const response = await apiClient.put<Candidate>(`/candidates/${id}`, data);

      if (response.success && response.data) {
        // Refresh the candidates list
        await fetchCandidates();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to update candidate');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const deleteCandidate = async (id: string) => {
    try {
      const response = await apiClient.delete<{ message: string }>(`/candidates/${id}`);

      if (response.success) {
        // Refresh the candidates list
        await fetchCandidates();
        return response.data;
      } else {
        throw new Error(response.error?.message || 'Failed to delete candidate');
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  useEffect(() => {
    if (organizationId) {
      fetchCandidates();
    }
  }, [organizationId]);

  return {
    candidates,
    loading,
    error,
    fetchCandidates,
    fetchCandidateById,
    createCandidate,
    updateCandidate,
    deleteCandidate,
  };
};