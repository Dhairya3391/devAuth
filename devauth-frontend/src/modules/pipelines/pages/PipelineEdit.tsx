// src/modules/pipelines/pages/PipelineEdit.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { usePipelines } from '../hooks/usePipelines';
import PipelineForm from '../components/PipelineForm';
import { Button } from '@/components/ui/button';
import type { UpdatePipelineInput, CreatePipelineInput } from '../types';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const PipelineEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchPipelineById, updatePipeline, loading: isSubmitting } = usePipelines(ORGANIZATION_ID);
  const [pipelineData, setPipelineData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchPipelineById(id)
        .then(data => {
          setPipelineData(data);
          setLoading(false);
        })
        .catch(err => {
          setError(err instanceof Error ? err.message : 'Failed to load pipeline');
          setLoading(false);
        });
    }
  }, [id]);

  const handleSubmit = async (data: CreatePipelineInput | UpdatePipelineInput) => {
    try {
      setError(null);
      if (id) {
        // Type guard to ensure we have the right type
        if ('id' in data) {
          await updatePipeline(id, data as UpdatePipelineInput);
        } else {
          // This shouldn't happen in edit form, but just in case
          await updatePipeline(id, data as UpdatePipelineInput);
        }
        navigate(`/pipelines/${id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update pipeline');
    }
  };

  const handleCancel = () => {
    if (id) {
      navigate(`/pipelines/${id}`);
    } else {
      navigate('/pipelines');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"></div>
          <p className="mt-4 text-davys-gray dark:text-rose-quartz">Loading pipeline...</p>
        </div>
      </div>
    );
  }

  if (error || !pipelineData) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error</div>
          <p className="text-davys-gray dark:text-rose-quartz mb-4">
            {error || 'Pipeline not found'}
          </p>
          <Link to="/pipelines">
            <Button>Back to Pipelines</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to={`/pipelines/${id}`} className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Pipeline
          </Link>
        </div>

        <div className="card">
          <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-6">
            Edit Pipeline
          </h1>

          {error && (
            <div className="mb-6 p-3 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <PipelineForm
            initialData={pipelineData}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default PipelineEdit;