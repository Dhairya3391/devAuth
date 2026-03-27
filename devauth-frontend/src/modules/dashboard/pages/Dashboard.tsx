// src/modules/dashboard/pages/Dashboard.tsx
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-seasalt dark:bg-eerie-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-black dark:text-seasalt mb-4">
            Please log in to continue
          </h1>
          <Link to="/login">
            <Button>Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black">
      {/* Header */}
      <header className="bg-white dark:bg-eerie-black border-b border-davys-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-black dark:text-seasalt">
                DevAuth Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-davys-gray dark:text-rose-quartz">
                Welcome, {user.firstName} {user.lastName}
              </span>
              <Button onClick={logout} variant="outline">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-black dark:text-seasalt mb-2">
            Overview
          </h2>
          <p className="text-davys-gray dark:text-rose-quartz">
            Welcome to your recruitment platform dashboard
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <h3 className="text-lg font-medium text-black dark:text-seasalt mb-2">
              Candidates
            </h3>
            <p className="text-3xl font-bold text-black dark:text-seasalt mb-2">
              24
            </p>
            <p className="text-davys-gray dark:text-rose-quartz text-sm">
              Active candidates
            </p>
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-black dark:text-seasalt mb-2">
              Pipelines
            </h3>
            <p className="text-3xl font-bold text-black dark:text-seasalt mb-2">
              3
            </p>
            <p className="text-davys-gray dark:text-rose-quartz text-sm">
              Active pipelines
            </p>
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-black dark:text-seasalt mb-2">
              Repositories
            </h3>
            <p className="text-3xl font-bold text-black dark:text-seasalt mb-2">
              12
            </p>
            <p className="text-davys-gray dark:text-rose-quartz text-sm">
              Tracked repositories
            </p>
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-black dark:text-seasalt mb-2">
              Analyses
            </h3>
            <p className="text-3xl font-bold text-black dark:text-seasalt mb-2">
              8
            </p>
            <p className="text-davys-gray dark:text-rose-quartz text-sm">
              Completed analyses
            </p>
          </div>
        </div>

        {/* Module Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-xl font-semibold text-black dark:text-seasalt mb-4">
              Candidates Management
            </h3>
            <p className="text-davys-gray dark:text-rose-quartz mb-4">
              Manage candidate profiles, view their information, and track their progress.
            </p>
            <Link to="/candidates">
              <Button variant="outline">View Candidates</Button>
            </Link>
          </div>

          <div className="card">
            <h3 className="text-xl font-semibold text-black dark:text-seasalt mb-4">
              Pipeline Management
            </h3>
            <p className="text-davys-gray dark:text-rose-quartz mb-4">
              Create and manage recruitment pipelines with customizable stages.
            </p>
            <Link to="/pipelines">
              <Button variant="outline">View Pipelines</Button>
            </Link>
          </div>

          <div className="card">
            <h3 className="text-xl font-semibold text-black dark:text-seasalt mb-4">
              Repository Tracking
            </h3>
            <p className="text-davys-gray dark:text-rose-quartz mb-4">
              Monitor and analyze code repositories for recruitment candidates.
            </p>
            <Link to="/repositories">
              <Button variant="outline">View Repositories</Button>
            </Link>
          </div>

          <div className="card">
            <h3 className="text-xl font-semibold text-black dark:text-seasalt mb-4">
              Code Analysis
            </h3>
            <p className="text-davys-gray dark:text-rose-quartz mb-4">
              Run and review technical assessments and code quality analyses.
            </p>
            <Link to="/analysis">
              <Button variant="outline">View Analysis</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;