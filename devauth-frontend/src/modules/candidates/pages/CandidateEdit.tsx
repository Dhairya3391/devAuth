// src/modules/candidates/pages/CandidateEdit.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCandidates } from '../hooks/useCandidates';
import CandidateForm from '../components/CandidateForm';
import { Button } from '@/components/ui/button';
import type { UpdateCandidateInput, CreateCandidateInput } from '../types';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const CandidateEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchCandidateById, updateCandidate, loading: isSubmitting } = useCandidates(ORGANIZATION_ID);
  const [candidateData, setCandidateData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchCandidateById(id)
        .then(data => {
          setCandidateData(data);
          setLoading(false);
        })
        .catch(err => {
          setError(err instanceof Error ? err.message : 'Failed to load candidate');
          setLoading(false);
        });
    }
  }, [id]);

  const handleSubmit = async (data: CreateCandidateInput | UpdateCandidateInput) => {
    try {
      setError(null);
      if (id) {
        // Type guard to ensure we have the right type
        if ('id' in data) {
          await updateCandidate(id, data as UpdateCandidateInput);
        } else {
          // This shouldn't happen in edit form, but just in case
          await updateCandidate(id, data as UpdateCandidateInput);
        }
        navigate(`/candidates/${id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update candidate');
    }
  };

  const handleCancel = () => {
    if (id) {
      navigate(`/candidates/${id}`);
    } else {
      navigate('/candidates');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"></div>
          <p className="mt-4 text-davys-gray dark:text-rose-quartz">Loading candidate...</p>
        </div>
      </div>
    );
  }

  if (error || !candidateData) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error</div>
          <p className="text-davys-gray dark:text-rose-quartz mb-4">
            {error || 'Candidate not found'}
          </p>
          <Link to="/candidates">
            <Button>Back to Candidates</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to={`/candidates/${id}`} className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Candidate
          </Link>
        </div>

        <div className="card">
          <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-6">
            Edit Candidate
          </h1>

          {error && (
            <div className="mb-6 p-3 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <CandidateForm
            initialData={candidateData}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default CandidateEdit;