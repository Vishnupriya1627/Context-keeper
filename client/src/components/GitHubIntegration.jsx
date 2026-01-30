import { useState, useEffect } from 'react';
import { Github, Download, CheckCircle } from 'lucide-react';
import api from '../services/api';

export default function GitHubIntegration({ user, onUserUpdate }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(null);

  // ❗ NO fallbacks – fail fast if env vars are missing
  const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    if (code && !user?.githubAccessToken) {
      handleGitHubCallback(code);
    } else if (user?.githubAccessToken) {
      fetchRepos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.githubAccessToken]);

  const handleGitHubCallback = async (code) => {
    try {
      setLoading(true);

      const response = await api.post('/github/connect', { code });
      onUserUpdate(response.data.user);

      // Remove ?code= from URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error) {
      console.error('Error connecting GitHub:', error);
      alert('Failed to connect GitHub');
    } finally {
      setLoading(false);
    }
  };

  const connectGitHub = () => {
    if (!GITHUB_CLIENT_ID || !REDIRECT_URI) {
      alert('GitHub OAuth configuration missing');
      return;
    }

    const githubAuthUrl =
      `https://github.com/login/oauth/authorize` +
      `?client_id=${GITHUB_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
      `&scope=repo user`;

    window.location.href = githubAuthUrl;
  };

  const disconnectGitHub = async () => {
    try {
      const response = await api.post('/github/disconnect');
      onUserUpdate(response.data.user);
      setRepos([]);
    } catch (error) {
      console.error('Error disconnecting GitHub:', error);
    }
  };

  const fetchRepos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/github/repos');
      setRepos(response.data);
    } catch (error) {
      console.error('Error fetching repos:', error);
    } finally {
      setLoading(false);
    }
  };

  const importRepo = async (repo) => {
    try {
      setImporting(repo.id);

      const response = await api.post('/github/import', {
        repoName: repo.name,
        owner: repo.owner.login,
      });

      alert(
        `🎉 Successfully imported and AI-analyzed ${response.data.sessionsImported} commits from ${repo.name}!`
      );
    } catch (error) {
      console.error('Error importing repo:', error);
      alert('Failed to import repository. Please try again.');
    } finally {
      setImporting(null);
    }
  };

  /* ---------------- UI ---------------- */

  if (!user?.githubAccessToken) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center border border-gray-200">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-900 rounded-xl mb-4">
          <Github size={32} className="text-white" />
        </div>

        <h2 className="text-2xl font-bold mb-2">Connect GitHub</h2>
        <p className="text-gray-600 mb-6">
          Import your repositories and commits automatically
        </p>

        <button
          onClick={connectGitHub}
          disabled={loading}
          className="bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 mx-auto font-medium disabled:opacity-50"
        >
          <Github size={20} />
          {loading ? 'Connecting...' : 'Connect with GitHub'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connected Status */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-600" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">
                GitHub Connected
              </h3>
              <p className="text-sm text-gray-600">
                @{user.githubUsername}
              </p>
            </div>
          </div>

          <button
            onClick={disconnectGitHub}
            className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
          >
            Disconnect
          </button>
        </div>
      </div>

      {/* Repositories */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Github size={20} />
          Your Repositories
        </h3>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          </div>
        ) : repos.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No repositories found
          </p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {repos.map((repo) => (
              <div
                key={repo.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-400 transition-all"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">
                    {repo.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {repo.description || 'No description'}
                  </p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-500">
                    <span>⭐ {repo.stargazers_count}</span>
                    <span>🍴 {repo.forks_count}</span>
                    <span>
                      Updated:{' '}
                      {new Date(repo.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => importRepo(repo)}
                  disabled={importing === repo.id}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium disabled:opacity-50"
                >
                  {importing === repo.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Download size={16} />
                      Import
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
