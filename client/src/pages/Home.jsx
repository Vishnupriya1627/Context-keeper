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
    <div className="relative min-h-screen bg-[#0A0C14]">
      {/* ambient glow */}
      <div className="pointer-events-none fixed -top-40 -left-32 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none fixed -bottom-40 -right-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-[120px]" />

      {/* faint dot grid */}
      <svg className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.15]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="dotgrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.5" fill="#3A3F55" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dotgrid)" />
      </svg>

      <div className="relative z-10">
        {/* chrome bar */}
        <div className="flex items-center gap-2 h-9 px-4 bg-[#12141F] border-b border-[#232838]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3A3F55]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3A3F55]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3A3F55]" />
          <span className="ml-2 font-mono text-xs text-[#565B70]">contextkeeper — dashboard</span>
        </div>

        {/* header */}
        <nav className="bg-[#0D0F1A]/95 backdrop-blur border-b border-[#232838]">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-cyan-400 rounded-lg flex items-center justify-center shadow-[0_0_30px_-8px_rgba(139,92,246,0.7)]">
                  <Brain size={22} className="text-[#0A0C14]" strokeWidth={2.5} />
                </div>
                <div>
                  <h1 className="font-mono text-xl font-semibold text-[#EDEFF7]">ContextKeeper</h1>
                  <p className="text-xs text-[#8A8FA3]">Your AI coding memory</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-[#EDEFF7]">{user?.name}</p>
                  <p className="text-xs text-[#8A8FA3]">{user?.email}</p>
                </div>
                <button
                  onClick={logout}
                  className="bg-[#12141F] border border-[#232838] text-[#B4B9CC] px-4 py-2 rounded-lg hover:bg-[#1A1D2B] hover:text-[#EDEFF7] transition-colors flex items-center gap-2 font-medium text-sm"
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
          <div className="flex gap-1 mb-6 bg-[#12141F] p-1 rounded-lg border border-[#232838] w-fit">
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'projects'
                  ? 'bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] shadow-sm'
                  : 'text-[#8A8FA3] hover:text-[#EDEFF7]'
              }`}
            >
              <Brain size={18} />
              Projects
            </button>
            <button
              onClick={() => setActiveTab('github')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'github'
                  ? 'bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] shadow-sm'
                  : 'text-[#8A8FA3] hover:text-[#EDEFF7]'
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
    </div>
  );
}