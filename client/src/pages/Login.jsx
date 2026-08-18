import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.name, formData.email, formData.password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-5 bg-[#0A0C14]">
      {/* Brand / visual panel */}
      <div className="relative hidden lg:flex lg:col-span-3 flex-col justify-between overflow-hidden bg-[#0A0C14] px-16 py-14 border-r border-[#1E2233]">
        {/* signature: context-graph background */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.55]"
          viewBox="0 0 800 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="edgeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.15" />
            </linearGradient>
            <radialGradient id="nodeGlow">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g stroke="url(#edgeGrad)" strokeWidth="1">
            <line x1="80" y1="120" x2="260" y2="230" />
            <line x1="260" y1="230" x2="220" y2="420" />
            <line x1="260" y1="230" x2="470" y2="180" />
            <line x1="470" y1="180" x2="620" y2="300" />
            <line x1="220" y1="420" x2="90" y2="560" />
            <line x1="220" y1="420" x2="400" y2="500" />
            <line x1="400" y1="500" x2="620" y2="300" />
            <line x1="400" y1="500" x2="360" y2="700" />
            <line x1="360" y1="700" x2="180" y2="790" />
            <line x1="360" y1="700" x2="560" y2="760" />
            <line x1="620" y1="300" x2="700" y2="480" />
            <line x1="700" y1="480" x2="560" y2="760" />
          </g>
          <g fill="#8B5CF6">
            <circle cx="80" cy="120" r="4" />
            <circle cx="470" cy="180" r="3" />
            <circle cx="90" cy="560" r="3" />
            <circle cx="700" cy="480" r="4" />
            <circle cx="180" cy="790" r="3" />
          </g>
          <g>
            <circle cx="260" cy="230" r="14" fill="url(#nodeGlow)" />
            <circle cx="260" cy="230" r="4" fill="#22D3EE" />
            <circle cx="220" cy="420" r="14" fill="url(#nodeGlow)" />
            <circle cx="220" cy="420" r="4" fill="#22D3EE" />
            <circle cx="620" cy="300" r="14" fill="url(#nodeGlow)" />
            <circle cx="620" cy="300" r="4" fill="#22D3EE" />
            <circle cx="400" cy="500" r="14" fill="url(#nodeGlow)" />
            <circle cx="400" cy="500" r="4" fill="#22D3EE" />
            <circle cx="360" cy="700" r="14" fill="url(#nodeGlow)" />
            <circle cx="360" cy="700" r="4" fill="#22D3EE" />
            <circle cx="560" cy="760" r="14" fill="url(#nodeGlow)" />
            <circle cx="560" cy="760" r="4" fill="#22D3EE" />
          </g>
        </svg>

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 shadow-[0_0_30px_-5px_rgba(139,92,246,0.6)]">
            <Brain size={22} className="text-[#0A0C14]" strokeWidth={2.5} />
          </div>
          <span className="font-mono text-sm tracking-[0.2em] text-[#8A8FA3] uppercase">
            ContextKeeper
          </span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-mono text-4xl font-semibold leading-tight text-[#EDEFF7]">
            Never lose your
            <br />
            coding context again
          </h1>
        </div>

        <div className="relative z-10 h-4" />
      </div>

      {/* Form panel */}
      <div className="col-span-1 lg:col-span-2 flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          {/* Mobile-only compact brand header */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400">
              <Brain size={22} className="text-[#0A0C14]" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-mono text-lg font-semibold text-[#EDEFF7]">ContextKeeper</h1>
              <p className="text-xs text-[#8A8FA3]">Never lose your coding context again</p>
            </div>
          </div>

          <h2 className="hidden lg:block text-2xl font-semibold text-[#EDEFF7]">
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="hidden lg:block mt-1 mb-8 text-sm text-[#8A8FA3]">
            {isLogin ? 'Log in to pick up where you left off.' : 'Set up your account to get started.'}
          </p>

          <div className="flex gap-1 mb-8 bg-[#12141F] p-1 rounded-lg border border-[#232838]">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                isLogin
                  ? 'bg-[#232838] text-[#EDEFF7] shadow-sm'
                  : 'text-[#8A8FA3] hover:text-[#EDEFF7]'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                !isLogin
                  ? 'bg-[#232838] text-[#EDEFF7] shadow-sm'
                  : 'text-[#8A8FA3] hover:text-[#EDEFF7]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-[#B4B9CC] mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#12141F] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#B4B9CC] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#12141F] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#B4B9CC] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#12141F] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] py-3 rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_25px_-8px_rgba(139,92,246,0.7)]"
            >
              {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign Up'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}