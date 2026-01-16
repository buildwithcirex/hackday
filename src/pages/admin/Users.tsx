import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { User } from '../../types';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'TEAM',
    teamName: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.getAllUsers();
      if (res.success && res.data) {
        setUsers(res.data.users);
      }
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.role === 'TEAM' && !formData.teamName) {
      setError('Team name is required for team accounts');
      return;
    }

    try {
      const res = await api.createUser(formData);
      if (res.success) {
        setSuccess('User created successfully!');
        setFormData({ email: '', password: '', role: 'TEAM', teamName: '' });
        setShowModal(false);
        loadUsers();
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create user');
    }
  };

  if (loading) {
    return (
      <Layout title="User Management">
        <div className="flex justify-center">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="User Management">
      <div className="mb-6 flex justify-between items-center">
        <p className="text-dark-400">Manage team and judge accounts</p>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Create User
        </button>
      </div>

      {success && (
        <div className="bg-green-600/20 border border-green-500/30 text-green-300 px-4 py-3 rounded-lg mb-4">
          {success}
        </div>
      )}

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="text-left py-3 px-4 text-dark-300 font-medium">Email</th>
                <th className="text-left py-3 px-4 text-dark-300 font-medium">Role</th>
                <th className="text-left py-3 px-4 text-dark-300 font-medium">Team Name</th>
                <th className="text-left py-3 px-4 text-dark-300 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-dark-700/50">
                  <td className="py-3 px-4">{user.email}</td>
                  <td className="py-3 px-4">
                    <span className={`badge ${user.role === 'TEAM' ? 'bg-blue-600/20 text-blue-300 border-blue-500/30' : 'bg-purple-600/20 text-purple-300 border-purple-500/30'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-dark-300">{user.team?.name || '-'}</td>
                  <td className="py-3 px-4 text-dark-400 text-sm">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Create New User</h3>

            {error && (
              <div className="bg-red-600/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="input-field"
                >
                  <option value="TEAM">Team</option>
                  <option value="JUDGE">Judge</option>
                </select>
              </div>

              {formData.role === 'TEAM' && (
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">Team Name</label>
                  <input
                    type="text"
                    value={formData.teamName}
                    onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              )}

              <div className="flex space-x-3">
                <button type="submit" className="btn-primary flex-1">
                  Create User
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setError('');
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminUsers;
