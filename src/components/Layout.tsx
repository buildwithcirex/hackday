import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getRoleBadge = () => {
    switch (user?.role) {
      case 'ADMIN':
        return <span className="badge bg-red-600/20 text-red-300 border border-red-500/30">Admin</span>;
      case 'TEAM':
        return <span className="badge bg-blue-600/20 text-blue-300 border border-blue-500/30">Team</span>;
      case 'JUDGE':
        return <span className="badge bg-purple-600/20 text-purple-300 border border-purple-500/30">Judge</span>;
      default:
        return null;
    }
  };

  const getNavLinks = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { path: '/admin/dashboard', label: 'Dashboard' },
          { path: '/admin/users', label: 'Users' },
          { path: '/admin/problems', label: 'Problem Statements' },
          { path: '/admin/teams', label: 'Teams' },
          { path: '/admin/leaderboard', label: 'Leaderboard' },
        ];
      case 'TEAM':
        return [
          { path: '/team/dashboard', label: 'Dashboard' },
          { path: '/team/project', label: 'My Project' },
          { path: '/team/submit', label: 'Submit' },
          { path: '/team/leaderboard', label: 'Leaderboard' },
        ];
      case 'JUDGE':
        return [
          { path: '/judge/dashboard', label: 'Dashboard' },
          { path: '/judge/teams', label: 'Teams' },
          { path: '/judge/my-scores', label: 'My Scores' },
        ];
      default:
        return [];
    }
  };

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Navigation Bar */}
      <nav className="bg-dark-800 border-b border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-2xl font-bold text-primary-500">HackDay</h1>
              <div className="hidden md:flex space-x-4">
                {getNavLinks().map((link) => (
                  <button
                    key={link.path}
                    onClick={() => navigate(link.path)}
                    className="text-dark-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {getRoleBadge()}
              <span className="text-sm text-dark-300">{user?.email}</span>
              <button
                onClick={handleLogout}
                className="btn-secondary text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {title && (
          <h2 className="text-3xl font-bold text-white mb-8">{title}</h2>
        )}
        {children}
      </main>
    </div>
  );
};

export default Layout;
