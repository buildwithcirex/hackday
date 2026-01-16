import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TeamDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [teamData, setTeamData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showTrackModal, setShowTrackModal] = useState(false);

  useEffect(() => {
    loadTeamData();
  }, []);

  const loadTeamData = async () => {
    try {
      const res = await api.getMyTeam();
      if (res.success && res.data) {
        setTeamData(res.data);
        
        // Show track selection modal if track not selected
        if (!res.data.team.track) {
          setShowTrackModal(true);
        }
      }
    } catch (error) {
      console.error('Error loading team data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Team Dashboard">
        <div className="flex justify-center">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  const team = teamData?.team;
  const avgScore = teamData?.avgScore || 0;
  const rank = teamData?.rank;

  return (
    <Layout title="Team Dashboard">
      {/* Team Info Card */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold">{team?.name}</h3>
            <p className="text-dark-400">{user?.email}</p>
          </div>
          {team?.track && (
            <span className={team.track === 'AGENTIC_AI' ? 'badge-agentic' : 'badge-open'}>
              {team.track === 'AGENTIC_AI' ? 'Agentic AI Track' : 'Open Innovation Track'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-dark-900 rounded-lg p-4">
            <p className="text-sm text-dark-400 mb-1">Status</p>
            <p className="text-lg font-bold capitalize">{team?.status?.replace('_', ' ').toLowerCase()}</p>
          </div>

          <div className="bg-dark-900 rounded-lg p-4">
            <p className="text-sm text-dark-400 mb-1">Average Score</p>
            <p className="text-lg font-bold text-primary-400">
              {avgScore > 0 ? avgScore.toFixed(2) : 'Not scored yet'}
            </p>
          </div>

          <div className="bg-dark-900 rounded-lg p-4">
            <p className="text-sm text-dark-400 mb-1">Rank</p>
            <p className="text-lg font-bold text-yellow-400">
              {rank ? `#${rank}` : 'Not ranked yet'}
            </p>
          </div>
        </div>
      </div>

      {/* Track Details */}
      {team?.track && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {team.track === 'OPEN_INNOVATION' && (
            <>
              {team.customTechStack && (
                <div className="card">
                  <h4 className="font-bold mb-3">Tech Stack</h4>
                  <p className="text-dark-300">{team.customTechStack}</p>
                </div>
              )}

              {team.tags && team.tags.length > 0 && (
                <div className="card">
                  <h4 className="font-bold mb-3">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {team.tags.map((tag: string, index: number) => (
                      <span key={index} className="badge bg-primary-600/20 text-primary-300 border-primary-500/30">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Submissions */}
      {team?.submissions && team.submissions.length > 0 && (
        <div className="card mb-6">
          <h4 className="font-bold mb-4">Latest Submission</h4>
          {team.submissions.map((sub: any) => (
            <div key={sub.id} className="bg-dark-900 rounded-lg p-4">
              <p className="text-dark-300 mb-3">{sub.description}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {sub.githubLink && (
                  <a href={sub.githubLink} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 text-sm">
                    🔗 GitHub
                  </a>
                )}
                {sub.demoLink && (
                  <a href={sub.demoLink} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 text-sm">
                    🎥 Demo
                  </a>
                )}
                {sub.pptUrl && (
                  <a href={sub.pptUrl} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 text-sm">
                    📊 PPT
                  </a>
                )}
                {sub.videoUrl && (
                  <a href={sub.videoUrl} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 text-sm">
                    📹 Video
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Scores Breakdown */}
      {team?.scores && team.scores.length > 0 && (
        <div className="card">
          <h4 className="font-bold mb-4">Scores Breakdown</h4>
          <div className="space-y-3">
            {team.scores.map((score: any) => (
              <div key={score.id} className="bg-dark-900 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm text-dark-400">Judge: {score.judge?.email}</span>
                  <span className="text-lg font-bold text-primary-400">{score.totalScore}</span>
                </div>
                {score.feedback && (
                  <p className="text-sm text-dark-300 mt-2">"{score.feedback}"</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Track Selection Modal (shown on first login) */}
      {showTrackModal && <TrackSelectionModal onComplete={() => { setShowTrackModal(false); refreshUser(); loadTeamData(); }} />}
    </Layout>
  );
};

// Track Selection Modal Component
const TrackSelectionModal: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [track, setTrack] = useState<string>('');
  const [problemStatementId, setProblemStatementId] = useState('');
  const [customTechStack, setCustomTechStack] = useState('');
  const [tags, setTags] = useState('');
  const [problems, setProblems] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (track === 'AGENTIC_AI') {
      loadProblems();
    }
  }, [track]);

  const loadProblems = async () => {
    try {
      const res = await api.getProblemStatements('AGENTIC_AI');
      if (res.success && res.data) {
        setProblems(res.data.problemStatements);
      }
    } catch (error) {
      console.error('Error loading problems:', error);
    }
  };

  const handleSubmit = async () => {
    setError('');

    if (!track) {
      setError('Please select a track');
      return;
    }

    if (track === 'AGENTIC_AI' && !problemStatementId) {
      setError('Please select a problem statement');
      return;
    }

    if (track === 'OPEN_INNOVATION' && !customTechStack) {
      setError('Please enter your tech stack');
      return;
    }

    try {
      const data: any = { track };

      if (track === 'AGENTIC_AI') {
        data.problemStatementId = problemStatementId;
      } else {
        data.customTechStack = customTechStack;
        data.tags = tags.split(',').map((t) => t.trim()).filter((t) => t);
      }

      const res = await api.selectTrack(data);
      if (res.success) {
        onComplete();
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to select track');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="card max-w-2xl w-full">
        <h3 className="text-2xl font-bold mb-6">Choose Your Track</h3>

        {error && (
          <div className="bg-red-600/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <button
              onClick={() => { setTrack('AGENTIC_AI'); setStep(2); }}
              className="w-full card hover:border-purple-500 transition-colors text-left"
            >
              <h4 className="text-xl font-bold mb-2 text-purple-400">🤖 Agentic AI Track</h4>
              <p className="text-dark-300">Work on predefined problem statements with AI-focused solutions</p>
            </button>

            <button
              onClick={() => { setTrack('OPEN_INNOVATION'); setStep(2); }}
              className="w-full card hover:border-green-500 transition-colors text-left"
            >
              <h4 className="text-xl font-bold mb-2 text-green-400">💡 Open Innovation Track</h4>
              <p className="text-dark-300">Define your own problem and build with custom tech stack</p>
            </button>
          </div>
        )}

        {step === 2 && track === 'AGENTIC_AI' && (
          <div>
            <h4 className="font-bold mb-4">Select a Problem Statement</h4>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {problems.map((problem) => (
                <button
                  key={problem.id}
                  onClick={() => setProblemStatementId(problem.id)}
                  className={`w-full card text-left ${problemStatementId === problem.id ? 'border-purple-500 bg-purple-600/10' : ''}`}
                >
                  <h5 className="font-bold mb-1">{problem.title}</h5>
                  <p className="text-sm text-dark-300">{problem.description}</p>
                </button>
              ))}
            </div>
            <div className="flex space-x-3 mt-6">
              <button onClick={handleSubmit} className="btn-primary flex-1" disabled={!problemStatementId}>
                Confirm Selection
              </button>
              <button onClick={() => setStep(1)} className="btn-secondary">
                Back
              </button>
            </div>
          </div>
        )}

        {step === 2 && track === 'OPEN_INNOVATION' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Tech Stack *</label>
              <textarea
                value={customTechStack}
                onChange={(e) => setCustomTechStack(e.target.value)}
                className="input-field"
                rows={3}
                placeholder="e.g., React, Node.js, PostgreSQL, AWS"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="input-field"
                placeholder="e.g., Web3, HealthTech, Sustainability"
              />
            </div>

            <div className="flex space-x-3">
              <button onClick={handleSubmit} className="btn-primary flex-1">
                Confirm Selection
              </button>
              <button onClick={() => setStep(1)} className="btn-secondary">
                Back
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamDashboard;
