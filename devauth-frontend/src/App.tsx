// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';

// Import auth pages
import Login from '@/modules/auth/pages/Login';
import Register from '@/modules/auth/pages/Register';

// Import dashboard page
import Dashboard from '@/modules/dashboard/pages/Dashboard';

// Import candidates pages
import CandidateList from '@/modules/candidates/pages/CandidateList';
import CandidateDetail from '@/modules/candidates/pages/CandidateDetail';
import CandidateCreate from '@/modules/candidates/pages/CandidateCreate';
import CandidateEdit from '@/modules/candidates/pages/CandidateEdit';

// Import pipelines pages
import PipelineList from '@/modules/pipelines/pages/PipelineList';
import PipelineDetail from '@/modules/pipelines/pages/PipelineDetail';
import PipelineCreate from '@/modules/pipelines/pages/PipelineCreate';
import PipelineEdit from '@/modules/pipelines/pages/PipelineEdit';

// Import repositories pages
import RepositoryList from '@/modules/repositories/pages/RepositoryList';
import RepositoryDetail from '@/modules/repositories/pages/RepositoryDetail';

// Import analysis pages
import AnalysisList from '@/modules/analysis/pages/AnalysisList';
import AnalysisDetail from '@/modules/analysis/pages/AnalysisDetail';

function App() {
  return (
    <Router>
      <AuthProvider>
        <MainLayout>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Candidates routes */}
            <Route path="/candidates" element={<CandidateList />} />
            <Route path="/candidates/new" element={<CandidateCreate />} />
            <Route path="/candidates/:id" element={<CandidateDetail />} />
            <Route path="/candidates/:id/edit" element={<CandidateEdit />} />

            {/* Pipelines routes */}
            <Route path="/pipelines" element={<PipelineList />} />
            <Route path="/pipelines/new" element={<PipelineCreate />} />
            <Route path="/pipelines/:id" element={<PipelineDetail />} />
            <Route path="/pipelines/:id/edit" element={<PipelineEdit />} />

            {/* Repositories routes */}
            <Route path="/repositories" element={<RepositoryList />} />
            <Route path="/repositories/:id" element={<RepositoryDetail />} />

            {/* Analysis routes */}
            <Route path="/analysis" element={<AnalysisList />} />
            <Route path="/analysis/:id" element={<AnalysisDetail />} />

            <Route path="/" element={<Dashboard />} />
          </Routes>
        </MainLayout>
      </AuthProvider>
    </Router>
  );
}

export default App;