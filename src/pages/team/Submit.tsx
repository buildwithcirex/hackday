import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';

const TeamSubmit: React.FC = () => {
  const [formData, setFormData] = useState({
    description: '',
    githubLink: '',
    demoLink: '',
    pptUrl: '',
    videoUrl: '',
  });
  const [config, setConfig] = useState<any>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadConfig();
    loadExistingSubmission();
  }, []);

  const loadConfig = async () => {
    try {
      const res = await api.getMyTeam();
      if (res.success && res.data) {
        // Check if team has selected track
        if (!res.data.team.track) {
          setError('Please select a track first from the dashboard');
        }
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
  };

  const loadExistingSubmission = async () => {
    try {
      const res = await api.getMyTeam();
      if (res.success && res.data?.team.submissions?.[0]) {
        const sub = res.data.team.submissions[0];
        setFormData({
          description: sub.description || '',
          githubLink: sub.githubLink || '',
          demoLink: sub.demoLink || '',
          pptUrl: sub.pptUrl || '',
          videoUrl: sub.videoUrl || '',
        });
      }
    } catch (error) {
      console.error('Error loading submission:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.description.trim()) {
      setError('Project description is required');
      setLoading(false);
      return;
    }

    try {
      const res = await api.submitProject(formData);
      if (res.success) {
        setSuccess('Project submitted successfully! 🎉');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to submit project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Submit Project">
      <div className="max-w-3xl mx-auto">
        {success && (
          <div className="bg-green-600/20 border border-green-500/30 text-green-300 px-4 py-3 rounded-lg mb-6">
            {success}
          </div>
        )}

        {error && (
          <div className="bg-red-600/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Project Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                rows={5}
                placeholder="Describe your project, the problem it solves, and the approach you took..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                GitHub Repository Link
              </label>
              <input
                type="url"
                value={formData.githubLink}
                onChange={(e) => setFormData({ ...formData, githubLink: e.target.value })}
                className="input-field"
                placeholder="https://github.com/username/repo"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Demo Link (Loom/YouTube)
              </label>
              <input
                type="url"
                value={formData.demoLink}
                onChange={(e) => setFormData({ ...formData, demoLink: e.target.value })}
                className="input-field"
                placeholder="https://loom.com/share/..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Presentation (PPT/PDF) Link
              </label>
              <input
                type="url"
                value={formData.pptUrl}
                onChange={(e) => setFormData({ ...formData, pptUrl: e.target.value })}
                className="input-field"
                placeholder="https://drive.google.com/..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Video Pitch Link
              </label>
              <input
                type="url"
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                className="input-field"
                placeholder="https://youtube.com/..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Project'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default TeamSubmit;
