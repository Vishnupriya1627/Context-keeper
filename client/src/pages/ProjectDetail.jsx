import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Calendar, Code, BarChart3 } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState('sessions'); // 'sessions' or 'timeline'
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
      setNewSession({ description: '', codeChanges: '', notes: '' });
      setShowSessionModal(false);
    } catch (error) {
      console.error('Error creating session:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} />
          Back to Projects
        </button>

        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project?.name}</h1>
            <p className="text-gray-600 mt-2">{sessions.length} coding sessions tracked</p>
          </div>
          <button
            onClick={() => setShowSessionModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium shadow-lg"
          >
            <Plus size={20} />
            Log Session
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-lg p-1 shadow-md w-fit">
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-6 py-2 rounded-md font-medium transition-all flex items-center gap-2 ${
              activeTab === 'sessions'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar size={18} />
            Sessions
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-6 py-2 rounded-md font-medium transition-all flex items-center gap-2 ${
              activeTab === 'timeline'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 size={18} />
            Timeline
          </button>
        </div>

        {activeTab === 'sessions' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Recent Sessions</h2>
            <div className="space-y-4">
              {sessions.length === 0 ? (
                <div className="card text-center py-8 text-gray-500">
                  <Code size={48} className="mx-auto mb-4 text-gray-400" />
                  <p>No sessions logged yet</p>
                  <p className="text-sm mt-2">Start tracking your coding sessions</p>
                </div>
              ) : (
                sessions.map((session) => (
                  <div key={session._id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-3 mb-3">
                      <Calendar size={20} className="text-blue-600 mt-1" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {new Date(session.createdAt).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-2">{session.description}</p>
                    {session.notes && (
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {session.notes}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <ChatInterface projectId={id} />
          </div>
        </div>
        ) : (
          <Timeline sessions={sessions} />
        )}
      </div>

      {showSessionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Log Coding Session</h2>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  What did you work on?
                </label>
                <input
                  type="text"
                  value={newSession.description}
                  onChange={(e) =>
                    setNewSession({ ...newSession, description: e.target.value })
                  }
                  placeholder="e.g., Implemented user authentication"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Code changes (optional)
                </label>
                <textarea
                  value={newSession.codeChanges}
                  onChange={(e) =>
                    setNewSession({ ...newSession, codeChanges: e.target.value })
                  }
                  placeholder="Paste important code snippets or git diff"
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes & blockers (optional)
                </label>
                <textarea
                  value={newSession.notes}
                  onChange={(e) =>
                    setNewSession({ ...newSession, notes: e.target.value })
                  }
                  placeholder="Any blockers, decisions, or things to remember"
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex-1 font-medium">
                  Save Session
                </button>
                <button
                  type="button"
                  onClick={() => setShowSessionModal(false)}
                  className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors flex-1 font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}