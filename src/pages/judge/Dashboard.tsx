import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { Team } from '../../types';

const JudgeDashboard: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [scoringTeam, setScoringTeam] = useState<string | null>(null);
  const [scoreForm, setScoreForm] = useState({
    innovation: 0,
    impact: 0,
    technical: 0,
    presentation: 0,
    feedback: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      const res = await api.getTeamsForJudging();
      if (res.success && res.data) {
        setTeams(res.data.teams);
      }
    } catch (error) {
      console.error('Error loading teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewProject = async (teamId: string) => {
    try {
      const res = await api.getTeamProject(teamId);
      if (res.success && res.data) {
        setSelectedTeam(res.data.team);
      }
    } catch (error) {
      console.error('Error loading team project:', error);
    }
  };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scoringTeam) return;

    setError('');
    setSuccess('');

    const criteriaScores = {
      innovation: scoreForm.innovation,
      impact: scoreForm.impact,
      technical: scoreForm.technical,
      presentation: scoreForm.presentation,
    };

    const totalScore = Object.values(criteriaScores).reduce((a, b) => a + b, 0);

    try {
      const res = await api.scoreTeam({
        teamId: scoringTeam,
        criteriaScores,
        totalScore,
        feedback: scoreForm.feedback,
      });

      if (res.success) {
        setSuccess('Score submitted successfully!');
        setScoringTeam(null);
        setScoreForm({ innovation: 0, impact: 0, technical: 0, presentation: 0, feedback: '' });
        loadTeams();
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to submit score');
    }
  };

  if (loading) {
    return (
      <Layout title="Judge Dashboard">
        <div className="flex justify-center">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Judge Dashboard">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Teams List */}
        <div className="card">
          <h3 className="text-xl font-bold mb-4">Teams to Evaluate ({teams.length})</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {teams.map((team: any) => (
              <div key={team.id} className="bg-dark-900 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold">{team.name}</h4>
                    <span className={team.track === 'AGENTIC_AI' ? 'badge-agentic text-xs' : 'badge-open text-xs'}>
                      {team.track === 'AGENTIC_AI' ? 'Agentic AI' : 'Open Innovation'}
                    </span>
                  </div>
                  {team.alreadyScored && (
                    <span className="badge bg-green-600/20 text-green-300 border-green-500/30 text-xs">
                      ✓ Scored
                    </span>
                  )}
                </div>
                <div className="flex space-x-2 mt-3">
                  <button
                    onClick={() => handleViewProject(team.id)}
                    className="btn-secondary text-sm flex-1"
                  >
                    View Project
                  </button>
                  <button
                    onClick={() => setScoringTeam(team.id)}
                    className="btn-primary text-sm flex-1"
                  >
                    {team.alreadyScored ? 'Update Score' : 'Score'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Project Details / Scoring Form */}
        <div>
          {selectedTeam && !scoringTeam && (
            <div className="card">
              <h3 className="text-xl font-bold mb-4">{selectedTeam.name}</h3>

              <div className="space-y-4">
                <div>
                  <span className={selectedTeam.track === 'AGENTIC_AI' ? 'badge-agentic' : 'badge-open'}>
                    {selectedTeam.track === 'AGENTIC_AI' ? 'Agentic AI Track' : 'Open Innovation Track'}
                  </span>
                </div>

                {selectedTeam.customTechStack && (
                  <div>
                    <h4 className="font-bold text-sm text-dark-400 mb-1">Tech Stack</h4>
                    <p>{selectedTeam.customTechStack}</p>
                  </div>
                )}

                {selectedTeam.tags && selectedTeam.tags.length > 0 && (
                  <div>
                    <h4 className="font-bold text-sm text-dark-400 mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedTeam.tags.map((tag, i) => (
                        <span key={i} className="badge bg-primary-600/20 text-primary-300 border-primary-500/30">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTeam.submissions && selectedTeam.submissions[0] && (
                  <div>
                    <h4 className="font-bold text-sm text-dark-400 mb-1">Description</h4>
                    <p className="text-dark-300">{selectedTeam.submissions[0].description}</p>

                    <div className="mt-4 space-y-2">
                      {selectedTeam.submissions[0].githubLink && (
                        <a
                          href={selectedTeam.submissions[0].githubLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-primary-400 hover:text-primary-300"
                        >
                          🔗 GitHub Repository
                        </a>
                      )}
                      {selectedTeam.submissions[0].demoLink && (
                        <a
                          href={selectedTeam.submissions[0].demoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-primary-400 hover:text-primary-300"
                        >
                          🎥 Demo Video
                        </a>
                      )}
                      {selectedTeam.submissions[0].pptUrl && (
                        <a
                          href={selectedTeam.submissions[0].pptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-primary-400 hover:text-primary-300"
                        >
                          📊 Presentation
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setSelectedTeam(null)}
                className="btn-secondary w-full mt-6"
              >
                Close
              </button>
            </div>
          )}

          {scoringTeam && (
            <div className="card">
              <h3 className="text-xl font-bold mb-4">Score Team</h3>

              <form onSubmit={handleScoreSubmit} className="space-y-4">
                {[
                  { key: 'innovation', label: 'Innovation (0-25)' },
                  { key: 'impact', label: 'Impact (0-25)' },
                  { key: 'technical', label: 'Technical Execution (0-25)' },
                  { key: 'presentation', label: 'Presentation (0-25)' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                      {label}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="25"
                      value={scoreForm[key as keyof typeof scoreForm] as number}
                      onChange={(e) =>
                        setScoreForm({ ...scoreForm, [key]: parseInt(e.target.value) || 0 })
                      }
                      className="input-field"
                      required
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Total Score
                  </label>
                  <div className="text-2xl font-bold text-primary-400">
                    {Object.values(scoreForm)
                      .filter((v) => typeof v === 'number')
                      .reduce((a: number, b) => a + (b as number), 0)}{' '}
                    / 100
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Feedback (Optional)
                  </label>
                  <textarea
                    value={scoreForm.feedback}
                    onChange={(e) => setScoreForm({ ...scoreForm, feedback: e.target.value })}
                    className="input-field"
                    rows={3}
                    placeholder="Provide constructive feedback..."
                  />
                </div>

                <div className="flex space-x-3">
                  <button type="submit" className="btn-primary flex-1">
                    Submit Score
                  </button>
                  <button
                    type="button"
                    onClick={() => setScoringTeam(null)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default JudgeDashboard;
