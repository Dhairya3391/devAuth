// src/modules/candidates/pages/CandidateList.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCandidates } from '../hooks/useCandidates';
import { Button } from '@/components/ui/button';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';
import EmptyState from '@/components/EmptyState';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  MobileTable,
  MobileTableCard,
  MobileTableHeader,
  MobileTableCell,
} from '@/components/ui/table-mobile';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const CandidateList: React.FC = () => {
  const { candidates, loading, error, fetchCandidates, deleteCandidate } = useCandidates(ORGANIZATION_ID);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCandidates = candidates.filter(candidate =>
    `${candidate.firstName} ${candidate.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this candidate?')) {
      try {
        await deleteCandidate(id);
      } catch (err) {
        alert('Failed to delete candidate');
      }
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading candidates..." fullScreen />;
  }

  if (error) {
    return (
      <ErrorDisplay
        title="Failed to Load Candidates"
        message={error}
        onRetry={fetchCandidates}
        onGoBack={() => window.history.back()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-black dark:text-seasalt">Candidates</h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                Manage your recruitment candidates
              </p>
            </div>
            <Link to="/candidates/new">
              <Button>
                Add Candidate
              </Button>
            </Link>
          </div>

          <div className="mt-6">
            <input
              type="text"
              placeholder="Search candidates..."
              className="input w-full max-w-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {filteredCandidates.length === 0 ? (
          <EmptyState
            title={searchTerm ? "No candidates found" : "No candidates yet"}
            description={searchTerm ? "No candidates match your search" : "Get started by adding a new candidate"}
            actionText="Add Candidate"
            onAction={() => window.location.hash = "/candidates/new"}
          />
        ) : (
          <>
            {/* Mobile View */}
            <MobileTable>
              {filteredCandidates.map((candidate) => (
                <MobileTableCard key={candidate.id}>
                  <MobileTableHeader>
                    {candidate.firstName} {candidate.lastName}
                  </MobileTableHeader>
                  <MobileTableCell label="Email">
                    {candidate.email}
                  </MobileTableCell>
                  <MobileTableCell label="Status">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      candidate.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : candidate.status === 'hired'
                        ? 'bg-blue-100 text-blue-800'
                        : candidate.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {candidate.status}
                    </span>
                  </MobileTableCell>
                  <MobileTableCell label="GitHub">
                    {candidate.githubUsername || '-'}
                  </MobileTableCell>
                  <div className="flex justify-end space-x-2 mt-3">
                    <Link to={`/candidates/${candidate.id}`}>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </Link>
                    <Link to={`/candidates/${candidate.id}/edit`}>
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(candidate.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </MobileTableCard>
              ))}
            </MobileTable>

            {/* Desktop View */}
            <div className="hidden md:block rounded-md border bg-white dark:bg-eerie-black">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>GitHub</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCandidates.map((candidate) => (
                    <TableRow key={candidate.id}>
                      <TableCell className="font-medium">
                        {candidate.firstName} {candidate.lastName}
                      </TableCell>
                      <TableCell>{candidate.email}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          candidate.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : candidate.status === 'hired'
                            ? 'bg-blue-100 text-blue-800'
                            : candidate.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {candidate.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        {candidate.githubUsername || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Link to={`/candidates/${candidate.id}`}>
                            <Button variant="outline" size="sm">
                              View
                            </Button>
                          </Link>
                          <Link to={`/candidates/${candidate.id}/edit`}>
                            <Button variant="outline" size="sm">
                              Edit
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(candidate.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CandidateList;