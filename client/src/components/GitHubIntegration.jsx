import { useState, useEffect } from "react";
import {
  Github,
  Download,
  CheckCircle,
  GitBranch,
  Star,
  GitFork,
  RefreshCw,
  Unplug,
} from "lucide-react";
import api from "../services/api";

export default function GitHubIntegration({ user, onUserUpdate }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(null);

  // ❗ NO fallbacks – fail fast if env vars are missing
  const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (code && !user?.githubAccessToken) {
      const processedCode = sessionStorage.getItem("github_oauth_code");

      // Prevent the same OAuth code from being processed twice
      if (processedCode === code) {
        return;
      }

      sessionStorage.setItem("github_oauth_code", code);

      // Remove ?code= from the URL immediately
      window.history.replaceState({}, document.title, window.location.pathname);

      handleGitHubCallback(code);
    } else if (user?.githubAccessToken) {
      fetchRepos();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.githubAccessToken]);

  const handleGitHubCallback = async (code) => {
    try {
      setLoading(true);

      const response = await api.post("/github/connect", { code });

      onUserUpdate(response.data.user);
    } catch (error) {
      console.error("Error connecting GitHub:", error);

      // Allow the OAuth code to be retried if the request genuinely failed
      sessionStorage.removeItem("github_oauth_code");

      alert("Failed to connect GitHub");
    } finally {
      setLoading(false);
    }
  };

  const connectGitHub = () => {
    if (!GITHUB_CLIENT_ID || !REDIRECT_URI) {
      alert("GitHub OAuth configuration missing");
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
      const response = await api.post("/github/disconnect");
      onUserUpdate(response.data.user);
      setRepos([]);
    } catch (error) {
      console.error("Error disconnecting GitHub:", error);
    }
  };

  const fetchRepos = async () => {
    try {
      setLoading(true);
      const response = await api.get("/github/repos");
      setRepos(response.data);
    } catch (error) {
      console.error("Error fetching repos:", error);
    } finally {
      setLoading(false);
    }
  };

  const importRepo = async (repo) => {
    try {
      setImporting(repo.id);

      const response = await api.post("/github/import", {
        repoName: repo.name,
        owner: repo.owner.login,
      });

      alert(
        `🎉 Successfully imported and AI-analyzed ${response.data.sessionsImported} commits from ${repo.name}!`,
      );
    } catch (error) {
      console.error("Error importing repo:", error);
      alert("Failed to import repository. Please try again.");
    } finally {
      setImporting(null);
    }
  };

  /* ---------------- UI ---------------- */

  if (!user?.githubAccessToken) {
    return (
      <div className="bg-[#12141F] border border-[#232838] rounded-xl p-8 text-center hover:border-[#343A52] transition-all">
        {/* GitHub Icon */}
        <div className="mx-auto mb-5 h-16 w-16 rounded-xl bg-[#1A1D2A] border border-[#2A3044] flex items-center justify-center shadow-[0_0_30px_-15px_rgba(139,92,246,0.5)]">
          <Github size={32} className="text-[#EDEFF7]" />
        </div>

        <h2 className="text-2xl font-semibold text-[#EDEFF7] mb-2">
          Connect GitHub
        </h2>

        <p className="text-sm text-[#8A8FA3] max-w-md mx-auto mb-7">
          Import your repositories and commits automatically into ContextKeeper.
        </p>

        <button
          onClick={connectGitHub}
          disabled={loading}
          className="bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] px-6 py-3 rounded-lg hover:opacity-90 transition-all flex items-center gap-2 mx-auto font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_25px_-8px_rgba(139,92,246,0.7)]"
        >
          <Github size={19} />

          {loading ? "Connecting..." : "Connect with GitHub"}
        </button>

        <p className="text-xs text-[#565B70] mt-5">
          Your repositories will be used to build your coding context.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Connected Status */}
      <div className="bg-[#12141F] border border-[#232838] rounded-xl p-5 hover:border-[#343A52] transition-all">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CheckCircle className="text-emerald-400" size={20} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-[#EDEFF7]">
                  GitHub Connected
                </h3>

                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] uppercase tracking-wider text-emerald-400">
                  Active
                </span>
              </div>

              <p className="text-sm text-[#8A8FA3] mt-0.5">
                @{user.githubUsername}
              </p>
            </div>
          </div>

          <button
            onClick={disconnectGitHub}
            className="flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/15 hover:border-red-500/30 transition-all text-sm font-medium"
          >
            <Unplug size={15} />
            Disconnect
          </button>
        </div>
      </div>

      {/* Repositories */}
      <div className="bg-[#12141F] border border-[#232838] rounded-xl p-6 hover:border-[#343A52] transition-all">
        {/* Repository Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-lg font-semibold text-[#EDEFF7] flex items-center gap-2">
              <Github size={19} />
              Your Repositories
            </h3>

            <p className="text-xs text-[#8A8FA3] mt-1">
              Import repositories to preserve your coding history.
            </p>
          </div>

          <button
            onClick={fetchRepos}
            disabled={loading}
            className="self-start sm:self-auto flex items-center gap-2 px-3 py-2 rounded-lg bg-[#1A1D2A] border border-[#2A3044] text-[#8A8FA3] hover:text-[#EDEFF7] hover:bg-[#232838] transition-all text-xs font-medium disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="h-9 w-9 rounded-full border-2 border-[#232838] border-t-violet-500 border-r-cyan-400 animate-spin" />

            <p className="text-sm text-[#8A8FA3] mt-4 font-mono">
              Fetching repositories...
            </p>
          </div>
        ) : repos.length === 0 ? (
          /* Empty */
          <div className="text-center py-10 bg-[#0A0C14] border border-[#232838] rounded-lg">
            <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-[#1A1D2A] border border-[#2A3044] flex items-center justify-center">
              <GitBranch size={22} className="text-[#8A8FA3]" />
            </div>

            <p className="text-[#B4B9CC] font-medium">No repositories found</p>

            <p className="text-xs text-[#565B70] mt-1">
              Your GitHub account doesn't have any accessible repositories.
            </p>
          </div>
        ) : (
          /* Repository List */
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {repos.map((repo) => (
              <div
                key={repo.id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#0A0C14] border border-[#232838] rounded-lg hover:border-[#343A52] hover:bg-[#0D0F18] transition-all"
              >
                {/* Repo Information */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <GitBranch size={15} className="text-violet-400 shrink-0" />

                    <h4 className="font-medium text-[#EDEFF7] truncate">
                      {repo.name}
                    </h4>

                    {repo.private && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#232838] text-[#8A8FA3]">
                        Private
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#8A8FA3] truncate">
                    {repo.description || "No description"}
                  </p>

                  {/* Repository Stats */}
                  <div className="flex flex-wrap gap-4 mt-3 text-xs text-[#565B70]">
                    <span className="flex items-center gap-1">
                      <Star size={12} />
                      {repo.stargazers_count}
                    </span>

                    <span className="flex items-center gap-1">
                      <GitFork size={12} />
                      {repo.forks_count}
                    </span>

                    <span>
                      Updated: {new Date(repo.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Import */}
                <button
                  onClick={() => importRepo(repo)}
                  disabled={importing === repo.id}
                  className="w-full sm:w-auto bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] px-4 py-2.5 rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_-10px_rgba(139,92,246,0.7)]"
                >
                  {importing === repo.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#0A0C14]/30 border-t-[#0A0C14]" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Download size={15} />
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
