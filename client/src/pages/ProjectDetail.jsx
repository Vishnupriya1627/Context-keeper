import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Calendar,
  Code,
  BarChart3,
  Clock,
} from 'lucide-react';
import { projectAPI, sessionAPI } from '../services/api';
import ChatInterface from '../components/ChatInterface';
import Timeline from '../components/Timeline';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [activeTab, setActiveTab] = useState('sessions');

  const [newSession, setNewSession] = useState({
    description: '',
    codeChanges: '',
    notes: '',
  });

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const fetchProjectData = async () => {
    try {
      const [projectRes, sessionsRes] = await Promise.all([
        projectAPI.getById(id),
        sessionAPI.getByProject(id),
      ]);

      setProject(projectRes.data);
      setSessions(sessionsRes.data);
    } catch (error) {
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();

    try {
      const response = await sessionAPI.create({
        projectId: id,
        ...newSession,
      });

      setSessions([response.data, ...sessions]);

      setNewSession({
        description: '',
        codeChanges: '',
        notes: '',
      });

      setShowSessionModal(false);
    } catch (error) {
      console.error('Error creating session:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0C14] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-[#232838] border-t-violet-500 border-r-cyan-400 animate-spin" />
          <p className="text-sm text-[#8A8FA3] font-mono">
            Loading project...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0C14] text-[#EDEFF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="group flex items-center gap-2 text-[#8A8FA3] hover:text-[#EDEFF7] mb-8 transition-colors"
        >
          <ArrowLeft
            size={18}
            className="group-hover:-translate-x-1 transition-transform"
          />
          <span className="text-sm font-medium">Back to Projects</span>
        </button>

        {/* Project Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5 mb-8">

          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-[#2A3044]">
                <Code size={20} className="text-cyan-400" />
              </div>

              <h1 className="text-3xl font-semibold text-[#EDEFF7]">
                {project?.name}
              </h1>
            </div>

            <p className="text-[#8A8FA3] text-sm">
              {sessions.length} coding{' '}
              {sessions.length === 1 ? 'session' : 'sessions'} tracked
            </p>
          </div>

          <button
            onClick={() => setShowSessionModal(true)}
            className="self-start bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] px-5 py-2.5 rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 font-semibold shadow-[0_0_25px_-8px_rgba(139,92,246,0.7)]"
          >
            <Plus size={19} />
            Log Session
          </button>
        </div>

        {/* Tabs */}
        <div className="inline-flex gap-1 mb-7 bg-[#12141F] p-1 rounded-lg border border-[#232838]">

          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-5 py-2.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === 'sessions'
                ? 'bg-[#232838] text-[#EDEFF7] shadow-sm'
                : 'text-[#8A8FA3] hover:text-[#EDEFF7]'
            }`}
          >
            <Calendar size={17} />
            Sessions
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-5 py-2.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === 'timeline'
                ? 'bg-[#232838] text-[#EDEFF7] shadow-sm'
                : 'text-[#8A8FA3] hover:text-[#EDEFF7]'
            }`}
          >
            <BarChart3 size={17} />
            Timeline
          </button>

        </div>

        {/* Sessions */}
        {activeTab === 'sessions' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Recent Sessions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#EDEFF7]">
                  Recent Sessions
                </h2>

                <span className="text-xs text-[#8A8FA3] font-mono">
                  {sessions.length} total
                </span>
              </div>

              <div className="space-y-4">

                {sessions.length === 0 ? (
                  <div className="bg-[#12141F] border border-[#232838] rounded-xl p-10 text-center">
                    <div className="mx-auto mb-4 h-14 w-14 rounded-xl bg-[#1A1D2A] flex items-center justify-center border border-[#2A3044]">
                      <Code size={26} className="text-[#8B5CF6]" />
                    </div>

                    <p className="text-[#EDEFF7] font-medium">
                      No sessions logged yet
                    </p>

                    <p className="text-sm text-[#8A8FA3] mt-2">
                      Start tracking your coding sessions
                    </p>

                    <button
                      onClick={() => setShowSessionModal(true)}
                      className="mt-5 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                      Log your first session →
                    </button>
                  </div>
                ) : (
                  sessions.map((session) => (
                    <div
                      key={session._id}
                      className="group bg-[#12141F] border border-[#232838] rounded-xl p-5 hover:border-[#343A52] hover:shadow-[0_0_30px_-15px_rgba(139,92,246,0.5)] transition-all"
                    >
                      <div className="flex items-start gap-3 mb-4">

                        <div className="h-9 w-9 shrink-0 rounded-lg bg-[#1A1D2A] border border-[#2A3044] flex items-center justify-center">
                          <Calendar
                            size={17}
                            className="text-cyan-400"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#8A8FA3]">
                            <Clock size={13} />

                            <p>
                              {new Date(
                                session.createdAt
                              ).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      <p className="text-[#EDEFF7] text-sm leading-relaxed mb-3">
                        {session.description}
                      </p>

                      {session.notes && (
                        <div className="bg-[#0A0C14] border border-[#232838] rounded-lg p-3">
                          <p className="text-xs text-[#8A8FA3] uppercase tracking-wider mb-1.5">
                            Notes
                          </p>

                          <p className="text-sm text-[#B4B9CC] leading-relaxed">
                            {session.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                )}

              </div>
            </div>

            {/* Chat */}
            <div>
              <ChatInterface projectId={id} />
            </div>

          </div>
        ) : (
          <div className="bg-[#12141F] border border-[#232838] rounded-xl p-5">
            <Timeline sessions={sessions} />
          </div>
        )}

      </div>

      {/* Session Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">

          <div className="bg-[#12141F] border border-[#2A3044] rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-[0_20px_80px_-20px_rgba(0,0,0,0.8)]">

            {/* Modal Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-[#2A3044] flex items-center justify-center">
                    <Code size={18} className="text-cyan-400" />
                  </div>

                  <h2 className="text-xl font-semibold text-[#EDEFF7]">
                    Log Coding Session
                  </h2>
                </div>

                <p className="text-sm text-[#8A8FA3]">
                  Capture what you worked on and what you want to remember.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleCreateSession}
              className="space-y-5"
            >

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-[#B4B9CC] mb-1.5">
                  What did you work on?
                </label>

                <input
                  type="text"
                  value={newSession.description}
                  onChange={(e) =>
                    setNewSession({
                      ...newSession,
                      description: e.target.value,
                    })
                  }
                  placeholder="e.g., Implemented user authentication"
                  className="w-full px-4 py-2.5 bg-[#0A0C14] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all"
                  required
                />
              </div>

              {/* Code Changes */}
              <div>
                <label className="block text-sm font-medium text-[#B4B9CC] mb-1.5">
                  Code changes{' '}
                  <span className="text-[#565B70] font-normal">
                    (optional)
                  </span>
                </label>

                <textarea
                  value={newSession.codeChanges}
                  onChange={(e) =>
                    setNewSession({
                      ...newSession,
                      codeChanges: e.target.value,
                    })
                  }
                  placeholder="Paste important code snippets or git diff"
                  rows={6}
                  className="w-full px-4 py-3 bg-[#0A0C14] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all font-mono text-sm resize-none"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-[#B4B9CC] mb-1.5">
                  Notes & blockers{' '}
                  <span className="text-[#565B70] font-normal">
                    (optional)
                  </span>
                </label>

                <textarea
                  value={newSession.notes}
                  onChange={(e) =>
                    setNewSession({
                      ...newSession,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Any blockers, decisions, or things to remember"
                  rows={4}
                  className="w-full px-4 py-3 bg-[#0A0C14] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => setShowSessionModal(false)}
                  className="flex-1 px-6 py-2.5 rounded-lg bg-[#1A1D2A] border border-[#2A3044] text-[#B4B9CC] hover:text-[#EDEFF7] hover:bg-[#232838] transition-all font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 px-6 py-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] hover:opacity-90 transition-all font-semibold shadow-[0_0_25px_-8px_rgba(139,92,246,0.7)]"
                >
                  Save Session
                </button>

              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}