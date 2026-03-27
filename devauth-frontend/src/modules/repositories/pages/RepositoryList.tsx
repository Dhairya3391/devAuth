// src/modules/repositories/pages/RepositoryList.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRepositories } from '../hooks/useRepositories';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Mock candidate ID for now
const CANDIDATE_ID = 'candidate-123';

const RepositoryList: React.FC = () => {
  const { repositories, loading, error } = useRepositories(CANDIDATE_ID);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRepositories = repositories.filter(repo =>
    repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    repo.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"></div>
          <p className="mt-4 text-davys-gray dark:text-rose-quartz">Loading repositories...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error</div>
          <p className="text-davys-gray dark:text-rose-quartz mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-black dark:text-seasalt">Repositories</h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                Manage code repositories for candidates
              </p>
            </div>
            <Button>
              Sync Repositories
            </Button>
          </div>

          <div className="mt-6">
            <input
              type="text"
              placeholder="Search repositories..."
              className="input w-full max-w-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {filteredRepositories.length === 0 ? (
          <div className="card text-center py-12">
            <h3 className="text-lg font-medium text-black dark:text-seasalt mb-2">
              No repositories found
            </h3>
            <p className="text-davys-gray dark:text-rose-quartz mb-4">
              {searchTerm ? 'No repositories match your search' : 'Get started by syncing repositories'}
            </p>
            <Button>
              Sync Repositories
            </Button>
          </div>
        ) : (
          <div className="rounded-md border bg-white dark:bg-eerie-black">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Visibility</TableHead>
                  <TableHead>Last Analyzed</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRepositories.map((repo) => (
                  <TableRow key={repo.id}>
                    <TableCell className="font-medium">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {repo.fullName}
                      </a>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-rose-quartz px-2.5 py-0.5 text-xs font-medium text-black">
                        {repo.provider}
                      </span>
                    </TableCell>
                    <TableCell>
                      {repo.isPrivate ? (
                        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                          Private
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          Public
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {repo.lastAnalyzed ? (
                        new Date(repo.lastAnalyzed).toLocaleDateString()
                      ) : (
                        <span className="text-davys-gray dark:text-rose-quartz">Never</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Link to={`/repositories/${repo.id}`}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                        <Button variant="outline" size="sm">
                          Analyze
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryList;