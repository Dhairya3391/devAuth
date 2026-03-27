// src/modules/analysis/pages/AnalysisList.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAnalysis } from '../hooks/useAnalysis';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const AnalysisList: React.FC = () => {
  const { analysisResults, loading, error, fetchAnalysisTypes } = useAnalysis();
  const [analysisTypes, setAnalysisTypes] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAnalysisTypes()
      .then(setAnalysisTypes)
      .catch(err => {
        console.error('Failed to fetch analysis types:', err);
      });
  }, []);

  const getTypeName = (typeId: string) => {
    const type = analysisTypes.find(t => t.id === typeId);
    return type ? type.name : typeId;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
            Completed
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
            Processing
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
            Pending
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
            {status}
          </span>
        );
    }
  };

  const filteredResults = analysisResults.filter(result =>
    getTypeName(result.type).toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.summary?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-seasalt mx-auto"></div>
          <p className="mt-4 text-davys-gray dark:text-rose-quartz">Loading analysis results...</p>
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
              <h1 className="text-2xl font-bold text-black dark:text-seasalt">Analysis Results</h1>
              <p className="text-davys-gray dark:text-rose-quartz">
                View and manage code analysis results
              </p>
            </div>
            <Button>
              New Analysis
            </Button>
          </div>

          <div className="mt-6">
            <input
              type="text"
              placeholder="Search analysis results..."
              className="input w-full max-w-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {filteredResults.length === 0 ? (
          <div className="card text-center py-12">
            <h3 className="text-lg font-medium text-black dark:text-seasalt mb-2">
              No analysis results found
            </h3>
            <p className="text-davys-gray dark:text-rose-quartz mb-4">
              {searchTerm ? 'No results match your search' : 'Get started by creating a new analysis'}
            </p>
            <Button>
              New Analysis
            </Button>
          </div>
        ) : (
          <div className="rounded-md border bg-white dark:bg-eerie-black">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredResults.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell className="font-medium">
                      {getTypeName(result.type)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(result.status)}
                    </TableCell>
                    <TableCell>
                      {result.score !== undefined ? (
                        <span className="font-medium">{result.score}/100</span>
                      ) : (
                        <span className="text-davys-gray dark:text-rose-quartz">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {result.summary || (
                        <span className="text-davys-gray dark:text-rose-quartz">No summary</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(result.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Link to={`/analysis/${result.id}`}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                        {result.status === 'pending' && (
                          <Button variant="outline" size="sm">
                            Execute
                          </Button>
                        )}
                        {result.status === 'processing' && (
                          <Button variant="outline" size="sm" disabled>
                            Cancel
                          </Button>
                        )}
                        {(result.status === 'completed' || result.status === 'failed') && (
                          <Button variant="outline" size="sm">
                            Re-run
                          </Button>
                        )}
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

export default AnalysisList;