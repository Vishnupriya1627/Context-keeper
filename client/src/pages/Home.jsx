import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Brain, Github } from 'lucide-react';
import Dashboard from '../components/Dashboard';
import GitHubIntegration from '../components/GitHubIntegration';

export default function Home() {
  const { user, logout, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' or 'github'

  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                <Brain size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">ContextKeeper</h1>
                <p className="text-xs text-gray-600">Your AI coding memory</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-600">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2 font-medium"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-lg p-1 shadow-md w-fit">
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-2 rounded-md font-medium transition-all flex items-center gap-2 ${
              activeTab === 'projects'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Brain size={18} />
            Projects
          </button>
          <button
            onClick={() => setActiveTab('github')}
            className={`px-6 py-2 rounded-md font-medium transition-all flex items-center gap-2 ${
              activeTab === 'github'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Github size={18} />
            GitHub
          </button>
        </div>

        {activeTab === 'projects' ? (
          <Dashboard />
        ) : (
          <GitHubIntegration user={user} onUserUpdate={handleUserUpdate} />
        )}
      </div>
    </div>
  );
}