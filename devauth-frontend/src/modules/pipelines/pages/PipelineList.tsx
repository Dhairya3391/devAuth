// src/modules/pipelines/pages/PipelineList.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePipelines } from '../hooks/usePipelines';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Mock organization ID for now
const ORGANIZATION_ID = 'org-123';

const PipelineList: React.FC = () => {
  const { pipelines, loading, error } = usePipelines(ORGANIZATION_ID);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPipelines = pipelines.filter(pipeline =>
    pipeline.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"></div>
          <p className="mt-4 text-davys-gray dark:text-rose-quartz">Loading pipelines...</p>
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
              <h1 className="text-2xl font-bold text-black dark:text-seasalt">Pipelines</h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                Manage your recruitment pipelines
              </p>
            </div>
            <Link to="/pipelines/new">
              <Button>
                Add Pipeline
              </Button>
            </Link>
          </div>

          <div className="mt-6">
            <input
              type="text"
              placeholder="Search pipelines..."
              className="input w-full max-w-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {filteredPipelines.length === 0 ? (
          <div className="card text-center py-12">
            <h3 className="text-lg font-medium text-black dark:text-seasalt mb-2">
              No pipelines found
            </h3>
            <p className="text-davys-gray dark:text-rose-quartz mb-4">
              {searchTerm ? 'No pipelines match your search' : 'Get started by adding a new pipeline'}
            </p>
            <Link to="/pipelines/new">
              <Button>
                Add Pipeline
              </Button>
            </Link>
          </div>
        ) : (
          <div className="rounded-md border bg-white dark:bg-eerie-black">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Stages</TableHead>
                  <TableHead>Candidates</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPipelines.map((pipeline) => (
                  <TableRow key={pipeline.id}>
                    <TableCell className="font-medium">{pipeline.name}</TableCell>
                    <TableCell>{pipeline.description || '-'}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-rose-quartz px-2.5 py-0.5 text-xs font-medium text-black">
                        3 stages
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-rose-quartz px-2.5 py-0.5 text-xs font-medium text-black">
                        12 candidates
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Link to={`/pipelines/${pipeline.id}`}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                        <Link to={`/pipelines/${pipeline.id}/edit`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                        <Button variant="outline" size="sm">
                          Delete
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

export default PipelineList;