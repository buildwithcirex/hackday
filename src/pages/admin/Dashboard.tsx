import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { SystemConfig, LeaderboardEntry } from '../../types';

const AdminDashboard: React.FC = () => {
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [stats, setStats] = useState({ teams: 0, submitted: 0, evaluated: 0 });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [configRes, teamsRes, leaderboardRes] = await Promise.all([
        api.getSystemConfig(),
        api.getAllTeams(),
        api.getMasterLeaderboard(),
      ]);

      if (configRes.success && configRes.data) {
        setConfig(configRes.data.config);
      }

      if (teamsRes.success && teamsRes.data) {
        const teams = teamsRes.data.teams;
        setStats({
          teams: teams.length,
          submitted: teams.filter((t) => t.status === 'SUBMITTED' || t.status === 'EVALUATED').length,
          evaluated: teams.filter((t) => t.status === 'EVALUATED').length,
        });
      }

      if (leaderboardRes.success && leaderboardRes.data) {
        setLeaderboard(leaderboardRes.data.leaderboard.slice(0, 5));
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSubmissions = async () => {
    try {
      const res = await api.toggleSubmissions(!config?.submissionsOpen);
      if (res.success && res.data) {
        setConfig(res.data.config);
      }
    } catch (error) {
      console.error('Error toggling submissions:', error);
    }
  };

  const handleToggleLeaderboard = async () => {
    try {
      const res = await api.toggleLeaderboard(!config?.leaderboardVisible);
      if (res.success && res.data) {
        setConfig(res.data.config);
      }
    } catch (error) {
      console.error('Error toggling leaderboard:', error);
    }
  };

  if (loading) {
    return (
      <Layout title="Admin Dashboard">
        <div className="flex justify-center">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Admin Dashboard">
      {/* System Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-xl font-bold mb-4">Submissions</h3>
          <div className="flex items-center justify-between">
            <span className="text-dark-300">
              Status: <span className={config?.submissionsOpen ? 'text-green-400' : 'text-red-400'}>
                {config?.submissionsOpen ? 'Open' : 'Closed'}
              </span>
            </span>
            <button
              onClick={handleToggleSubmissions}
              className={config?.submissionsOpen ? 'btn-danger' : 'btn-primary'}
            >
              {config?.submissionsOpen ? 'Close' : 'Open'} Submissions
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="text-xl font-bold mb-4">Leaderboard</h3>
          <div className="flex items-center justify-between">
            <span className="text-dark-300">
              Visibility: <span className={config?.leaderboardVisible ? 'text-green-400' : 'text-red-400'}>
                {config?.leaderboardVisible ? 'Visible' : 'Hidden'}
              </span>
            </span>
            <button
              onClick={handleToggleLeaderboard}
              className={config?.leaderboardVisible ? 'btn-danger' : 'btn-primary'}
            >
              {config?.leaderboardVisible ? 'Hide' : 'Show'} Leaderboard
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-primary-600/20 to-primary-800/20 border-primary-500/30">
          <h3 className="text-sm font-medium text-dark-300 mb-1">Total Teams</h3>
          <p className="text-4xl font-bold text-primary-400">{stats.teams}</p>
        </div>

        <div className="card bg-gradient-to-br from-green-600/20 to-green-800/20 border-green-500/30">
          <h3 className="text-sm font-medium text-dark-300 mb-1">Submitted</h3>
          <p className="text-4xl font-bold text-green-400">{stats.submitted}</p>
        </div>

        <div className="card bg-gradient-to-br from-purple-600/20 to-purple-800/20 border-purple-500/30">
          <h3 className="text-sm font-medium text-dark-300 mb-1">Evaluated</h3>
          <p className="text-4xl font-bold text-purple-400">{stats.evaluated}</p>
        </div>
      </div>

      {/* Top 5 Leaderboard */}
      <div className="card">
        <h3 className="text-xl font-bold mb-4">Top 5 Teams</h3>
        {leaderboard.length === 0 ? (
          <p className="text-dark-400">No teams have been evaluated yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left py-3 px-4 text-dark-300 font-medium">Rank</th>
                  <th className="text-left py-3 px-4 text-dark-300 font-medium">Team</th>
                  <th className="text-left py-3 px-4 text-dark-300 font-medium">Track</th>
                  <th className="text-left py-3 px-4 text-dark-300 font-medium">Avg Score</th>
                  <th className="text-left py-3 px-4 text-dark-300 font-medium">Judges</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => (
                  <tr key={entry.teamId} className="border-b border-dark-700/50">
                    <td className="py-3 px-4">
                      <span className={`font-bold ${index === 0 ? 'text-yellow-400 text-xl' : index === 1 ? 'text-gray-300 text-lg' : index === 2 ? 'text-orange-400' : 'text-white'}`}>
                        #{index + 1}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium">{entry.teamName}</td>
                    <td className="py-3 px-4">
                      <span className={entry.track === 'AGENTIC_AI' ? 'badge-agentic' : 'badge-open'}>
                        {entry.track === 'AGENTIC_AI' ? 'Agentic AI' : 'Open Innovation'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-primary-400 font-bold">{entry.avgScore}</td>
                    <td className="py-3 px-4 text-dark-300">{entry.judgeCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminDashboard;
