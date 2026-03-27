// src/modules/pipelines/pages/PipelineCreate.tsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usePipelines } from '../hooks/usePipelines';
import PipelineForm from '../components/PipelineForm';
import type { CreatePipelineInput } from '../types';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const PipelineCreate: React.FC = () => {
  const navigate = useNavigate();
  const { createPipeline, loading: isSubmitting } = usePipelines(ORGANIZATION_ID);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CreatePipelineInput) => {
    try {
      setError(null);
      await createPipeline(data);
      navigate('/pipelines');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create pipeline');
    }
  };

  const handleCancel = () => {
    navigate('/pipelines');
  };

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/pipelines" className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Pipelines
          </Link>
        </div>

        <div className="card">
          <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-6">
            Add New Pipeline
          </h1>

          {error && (
            <div className="mb-6 p-3 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <PipelineForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default PipelineCreate;