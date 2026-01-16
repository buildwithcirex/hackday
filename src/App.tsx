import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import TeamDashboard from './pages/team/Dashboard';
import TeamSubmit from './pages/team/Submit';
import JudgeDashboard from './pages/judge/Dashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/problems" element={<div>Problem Statements Page (TODO)</div>} />
            <Route path="/admin/teams" element={<div>Teams Management Page (TODO)</div>} />
            <Route path="/admin/leaderboard" element={<div>Master Leaderboard Page (TODO)</div>} />
          </Route>

          {/* Team Routes */}
          <Route element={<ProtectedRoute allowedRoles={['TEAM']} />}>
            <Route path="/team/dashboard" element={<TeamDashboard />} />
            <Route path="/team/project" element={<TeamDashboard />} />
            <Route path="/team/submit" element={<TeamSubmit />} />
            <Route path="/team/leaderboard" element={<div>Team Leaderboard Page (TODO)</div>} />
          </Route>

          {/* Judge Routes */}
          <Route element={<ProtectedRoute allowedRoles={['JUDGE']} />}>
            <Route path="/judge/dashboard" element={<JudgeDashboard />} />
            <Route path="/judge/teams" element={<JudgeDashboard />} />
            <Route path="/judge/my-scores" element={<div>My Scores Page (TODO)</div>} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<div className="min-h-screen bg-dark-900 flex items-center justify-center text-white">404 - Page Not Found</div>} />
          <Route path="/unauthorized" element={<div className="min-h-screen bg-dark-900 flex items-center justify-center text-white">Unauthorized Access</div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
