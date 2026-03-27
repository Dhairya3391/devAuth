// src/modules/candidates/pages/CandidateCreate.tsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCandidates } from '../hooks/useCandidates';
import CandidateForm from '../components/CandidateForm';
import type { CreateCandidateInput } from '../types';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const CandidateCreate: React.FC = () => {
  const navigate = useNavigate();
  const { createCandidate, loading: isSubmitting } = useCandidates(ORGANIZATION_ID);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CreateCandidateInput) => {
    try {
      setError(null);
      await createCandidate(data);
      navigate('/candidates');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create candidate');
    }
  };

  const handleCancel = () => {
    navigate('/candidates');
  };

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/candidates" className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Candidates
          </Link>
        </div>

        <div className="card">
          <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-6">
            Add New Candidate
          </h1>

          {error && (
            <div className="mb-6 p-3 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <CandidateForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default CandidateCreate;