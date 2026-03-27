// src/modules/pipelines/pages/PipelineDetail.tsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePipelines } from '../hooks/usePipelines';
import { Button } from '@/components/ui/button';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const PipelineDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { pipelines, loading } = usePipelines(ORGANIZATION_ID);

  const pipeline = pipelines.find(p => p.id === id);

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

  if (!pipeline) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Pipeline not found</div>
          <p className="text-davys-gray dark:text-rose-quartz mb-4">
            The pipeline you're looking for doesn't exist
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
          <Link to="/pipelines" className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Pipelines
          </Link>
        </div>

        <div className="card">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-2">
                {pipeline.name}
              </h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                {pipeline.description}
              </p>
            </div>
            <div className="flex space-x-3">
              <Link to={`/pipelines/${pipeline.id}/edit`}>
                <Button>Edit Pipeline</Button>
              </Link>
              <Button variant="outline">Delete Pipeline</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Created By
              </h3>
              <p className="text-black dark:text-seasalt">
                {pipeline.createdBy}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Created At
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(pipeline.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Updated At
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(pipeline.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="border-t border-davys-gray pt-6">
            <h2 className="text-xl font-semibold text-black dark:text-seasalt mb-4">Pipeline Stages</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-seasalt dark:bg-davys-gray rounded-md">
                <span className="font-medium">Applied</span>
                <span className="text-davys-gray dark:text-rose-quartz text-sm">1 - Initial Screening</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-seasalt dark:bg-davys-gray rounded-md">
                <span className="font-medium">Technical Interview</span>
                <span className="text-davys-gray dark:text-rose-quartz text-sm">2 - Technical Evaluation</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-seasalt dark:bg-davys-gray rounded-md">
                <span className="font-medium">Final Interview</span>
                <span className="text-davys-gray dark:text-rose-quartz text-sm">3 - Leadership Review</span>
              </div>
            </div>
          </div>

          <div className="border-t border-davys-gray pt-6 mt-6">
            <h2 className="text-xl font-semibold text-black dark:text-seasalt mb-4">Pipeline Candidates</h2>
            <div className="bg-white dark:bg-eerie-black rounded-md border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-davys-gray">
                    <th className="text-left p-3">Name</th>
                    <th className="text-left p-3">Stage</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-right p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-davys-gray">
                    <td className="p-3">John Doe</td>
                    <td className="p-3">Technical Interview</td>
                    <td className="p-3">
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Active
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <Link to={`/candidates/${'candidate-123'}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </td>
                  </tr>
                  <tr className="border-b border-davys-gray">
                    <td className="p-3">Jane Smith</td>
                    <td className="p-3">Final Interview</td>
                    <td className="p-3">
                      <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        Hired
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <Link to={`/candidates/${'candidate-456'}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PipelineDetail;