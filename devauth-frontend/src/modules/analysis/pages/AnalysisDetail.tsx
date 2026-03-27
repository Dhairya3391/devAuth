// src/modules/analysis/pages/AnalysisDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAnalysis } from '../hooks/useAnalysis';
import { Button } from '@/components/ui/button';

const AnalysisDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    fetchAnalysisResultById,
    fetchAnalysisJobStatus,
    executeAnalysisJob,
    cancelAnalysisJob,
    loading
  } = useAnalysis();

  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [jobStatus, setJobStatus] = useState<any>(null);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchAnalysisResultById(id)
        .then(data => {
          setAnalysisResult(data);
        })
        .catch(err => {
          setError(err instanceof Error ? err.message : 'Failed to load analysis result');
        });

      // Set up polling for job status if the analysis is pending or processing
      const pollStatus = () => {
        fetchAnalysisJobStatus(id)
          .then(statusData => {
            setJobStatus(statusData);
            if (statusData.status === 'pending' || statusData.status === 'processing') {
              setTimeout(pollStatus, 3000); // Poll every 3 seconds
            }
          })
          .catch(err => {
            console.error('Failed to fetch job status:', err);
          });
      };

      pollStatus();
    }
  }, [id]);

  const handleExecute = async () => {
    if (!id) return;

    try {
      setExecuting(true);
      setError(null);
      await executeAnalysisJob(id, {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to execute analysis');
    } finally {
      setExecuting(false);
    }
  };

  const handleCancel = async () => {
    if (!id) return;

    if (window.confirm('Are you sure you want to cancel this analysis job?')) {
      try {
        await cancelAnalysisJob(id);
        // In a real app, after canceling, we'd navigate back or refresh data
        window.location.reload();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to cancel analysis');
      }
    }
  };

  if (loading && !analysisResult) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"></div>
          <p className="mt-4 text-davys-gray dark:text-rose-quartz">Loading analysis...</p>
        </div>
      </div>
    );
  }

  if (error || !analysisResult) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error</div>
          <p className="text-davys-gray dark:text-rose-quartz mb-4">
            {error || 'Analysis not found'}
          </p>
          <Link to="/analysis">
            <Button>Back to Analysis</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/analysis" className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Analysis
          </Link>
        </div>

        <div className="card">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-2">
                {analysisResult.type} Analysis
              </h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                Analysis ID: {analysisResult.id}
              </p>
            </div>
            <div className="flex space-x-2">
              {(analysisResult.status === 'pending' || analysisResult.status === 'failed') && (
                <Button onClick={handleExecute} disabled={executing}>
                  {executing ? 'Executing...' : 'Execute Analysis'}
                </Button>
              )}
              {analysisResult.status === 'processing' && (
                <Button onClick={handleCancel} variant="outline">
                  Cancel Analysis
                </Button>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Status
              </h3>
              <div className="flex items-center">
                {analysisResult.status === 'completed' ? (
                  <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                    Completed
                  </span>
                ) : analysisResult.status === 'processing' ? (
                  <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                    Processing
                  </span>
                ) : analysisResult.status === 'pending' ? (
                  <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                    Pending
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                    Failed
                  </span>
                )}
                {analysisResult.status === 'processing' && jobStatus && (
                  <span className="ml-2 text-sm text-davys-gray dark:text-rose-quartz">
                    ({jobStatus.progress}%)
                  </span>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Priority
              </h3>
              <p className="text-black dark:text-seasalt">
                {analysisResult.priority}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Created At
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(analysisResult.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Updated At
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(analysisResult.updatedAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Score
              </h3>
              <p className="text-black dark:text-seasalt text-xl font-bold">
                {analysisResult.score !== undefined ? `${analysisResult.score}/100` : 'N/A'}
              </p>
            </div>
          </div>

          {analysisResult.summary && (
            <div className="border-t border-davys-gray pt-6 mb-6">
              <h2 className="text-xl font-semibold text-black dark:text-seasalt mb-3">Summary</h2>
              <div className="bg-white dark:bg-eerie-black p-4 rounded-md">
                <p className="text-davys-gray dark:text-rose-quartz whitespace-pre-line">
                  {analysisResult.summary}
                </p>
              </div>
            </div>
          )}

          {analysisResult.details && (
            <div className="border-t border-davys-gray pt-6">
              <h2 className="text-xl font-semibold text-black dark:text-seasalt mb-3">Detailed Results</h2>
              <div className="bg-white dark:bg-eerie-black p-4 rounded-md">
                <pre className="text-sm text-davys-gray dark:text-rose-quartz overflow-x-auto">
                  {JSON.stringify(analysisResult.details, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisDetail;