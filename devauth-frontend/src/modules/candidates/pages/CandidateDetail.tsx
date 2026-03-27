// src/modules/candidates/pages/CandidateDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCandidates } from '../hooks/useCandidates';
import { Button } from '@/components/ui/button';
import type { Candidate } from '../types';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const CandidateDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchCandidateById, loading, error } = useCandidates(ORGANIZATION_ID);
  const [candidate, setCandidate] = useState<Candidate | null>(null);

  useEffect(() => {
    if (id) {
      fetchCandidateById(id)
        .then(setCandidate)
        .catch(err => {
          console.error(err);
        });
    }
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this candidate?')) {
      // In a real implementation, we would call the deleteCandidate hook
      // For now, we'll just navigate back to the list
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

  if (error || !candidate) {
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
          <Link to="/candidates" className="text-davys-gray dark:text-rose-quartz hover:underline">
            ← Back to Candidates
          </Link>
        </div>

        <div className="card">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-2">
                {candidate.firstName} {candidate.lastName}
              </h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                {candidate.email}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full ${
              candidate.status === 'active'
                ? 'bg-green-100 text-green-800'
                : candidate.status === 'hired'
                ? 'bg-blue-100 text-blue-800'
                : candidate.status === 'rejected'
                ? 'bg-red-100 text-red-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {candidate.status.charAt(0).toUpperCase() + candidate.status.slice(1)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {candidate.phone && (
              <div>
                <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                  Phone
                </h3>
                <p className="text-black dark:text-seasalt">
                  {candidate.phone}
                </p>
              </div>
            )}

            {candidate.githubUsername && (
              <div>
                <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                  GitHub
                </h3>
                <p className="text-black dark:text-seasalt">
                  {candidate.githubUsername}
                </p>
              </div>
            )}

            {candidate.linkedinUrl && (
              <div>
                <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                  LinkedIn
                </h3>
                <p className="text-black dark:text-seasalt">
                  <a
                    href={candidate.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View Profile
                  </a>
                </p>
              </div>
            )}

            {candidate.resumeUrl && (
              <div>
                <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                  Resume
                </h3>
                <p className="text-black dark:text-seasalt">
                  <a
                    href={candidate.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View Resume
                  </a>
                </p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Created
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(candidate.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-davys-gray dark:text-rose-quartz mb-1">
                Last Updated
              </h3>
              <p className="text-black dark:text-seasalt">
                {new Date(candidate.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to={`/candidates/${candidate.id}/edit`}>
              <Button>Edit Candidate</Button>
            </Link>
            <Button variant="outline" onClick={handleDelete}>
              Delete Candidate
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;