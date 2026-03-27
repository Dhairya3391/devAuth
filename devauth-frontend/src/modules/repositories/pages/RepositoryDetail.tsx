// src/modules/repositories/pages/RepositoryDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useRepositories } from '../hooks/useRepositories';
import { Button } from '@/components/ui/button';

const RepositoryDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { fetchRepositoryById, fetchRepositoryStats, analyzeRepository, loading } = useRepositories();
  const [repository, setRepository] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchRepositoryById(id)
        .then(data => {
          setRepository(data);
        })
        .catch(err => {
          setError(err instanceof Error ? err.message : 'Failed to load repository');
        });

      fetchRepositoryStats(id)
        .then(data => {
          setStats(data);
        })
        .catch(err => {
          console.error('Failed to load stats:', err);
        });
    }
  }, [id]);

  const handleAnalyze = async () => {
    if (!id) return;

    try {
      setAnalyzing(true);
      setError(null);
      await analyzeRepository(id, { priority: 2 });
      // In a real app, we would poll for the analysis status
      alert('Analysis started successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start analysis');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading && !repository) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"></div>
          <p className="mt-4 text-davys-gray dark:text-rose-quartz">Loading repository...</p>
        </div>
      </div>
    );
  }

  if (error || !repository) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error</div>
          <p className="text-davys-gray dark:text-rose-quartz mb-4">
            {error || 'Repository not found'}
          </p>
          <Link to="/repositories">
            <Button>Back to Repositories</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/repositories" className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Repositories
          </Link>
        </div>

        <div className="card">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-2">
                {repository.fullName}
              </h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                <a
                  href={repository.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {repository.url}
                </a>
              </p>
            </div>
            <Button onClick={handleAnalyze} disabled={analyzing}>
              {analyzing ? 'Analyzing...' : 'Analyze Repository'}
            </Button>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Provider
              </h3>
              <p className="text-black dark:text-seasalt">
                {repository.provider}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Visibility
              </h3>
              <p className="text-black dark:text-seasalt">
                {repository.isPrivate ? 'Private' : 'Public'}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Created At
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(repository.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Last Updated
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(repository.updatedAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Last Analyzed
              </h3>
              <p className="text-black dark:text-seasalt">
                {repository.lastAnalyzed
                  ? new Date(repository.lastAnalyzed).toLocaleDateString()
                  : 'Never'}
              </p>
            </div>
          </div>

          {stats && (
            <div className="border-t border-davys-gray pt-6">
              <h2 className="text-xl font-semibold text-black dark:text-seasalt mb-4">Repository Statistics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card text-center">
                  <div className="text-2xl font-bold text-black dark:text-seasalt">
                    {stats.totalCommits}
                  </div>
                  <div className="text-davys-gray dark:text-rose-quartz text-sm">
                    Total Commits
                  </div>
                </div>

                <div className="card text-center">
                  <div className="text-2xl font-bold text-black dark:text-seasalt">
                    {stats.totalFiles}
                  </div>
                  <div className="text-davys-gray dark:text-rose-quartz text-sm">
                    Total Files
                  </div>
                </div>

                <div className="card text-center">
                  <div className="text-2xl font-bold text-black dark:text-seasalt">
                    {Object.keys(stats.languages).length}
                  </div>
                  <div className="text-davys-gray dark:text-rose-quartz text-sm">
                    Languages
                  </div>
                </div>

                <div className="card text-center">
                  <div className="text-2xl font-bold text-black dark:text-seasalt">
                    {new Date(stats.lastCommitDate).toLocaleDateString()}
                  </div>
                  <div className="text-davys-gray dark:text-rose-quartz text-sm">
                    Last Commit
                  </div>
                </div>
              </div>

              {Object.keys(stats.languages).length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-black dark:text-seasalt mb-3">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(stats.languages).map(([language, percentage]) => {
                      const percentageValue = typeof percentage === 'string' ? parseInt(percentage) : percentage as number;
                      return (
                        <div
                          key={language}
                          className="inline-flex items-center rounded-full bg-rose-quartz px-3 py-1 text-sm font-medium text-black"
                        >
                          {language}: {percentageValue}%
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RepositoryDetail;