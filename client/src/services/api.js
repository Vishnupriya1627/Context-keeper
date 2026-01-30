import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

// Project APIs
export const projectAPI = {
  getAll: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};

// Session APIs
export const sessionAPI = {
  getByProject: (projectId) => api.get(`/sessions/project/${projectId}`),
  create: (data) => api.post('/sessions', data),
  getSummary: (sessionId) => api.get(`/sessions/${sessionId}/summary`),
  askQuestion: (projectId, question) => 
    api.post(`/sessions/ask`, { projectId, question }),
};

// GitHub APIs
export const githubAPI = {
  connect: (code) => api.post('/github/connect', { code }),
  disconnect: () => api.post('/github/disconnect'),
  getRepos: () => api.get('/github/repos'),
  import: (repoName, owner) => api.post('/github/import', { repoName, owner }),
};

export default api;