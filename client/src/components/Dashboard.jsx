import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Folder, Clock, Sparkles } from 'lucide-react';
import { projectAPI } from '../services/api';
import ProjectCard from './ProjectCard';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await projectAPI.getAll();
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();

    try {
      const response = await projectAPI.create({
        name: newProjectName,
      });

      setProjects([...projects, response.data]);
      setNewProjectName('');
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0C14] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-[#232838] border-t-violet-500 border-r-cyan-400 animate-spin" />
          <p className="text-sm text-[#8A8FA3] font-mono">
            Loading projects...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0C14] text-[#EDEFF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10">

          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl font-semibold text-[#EDEFF7]">
                Your Projects
              </h1>

              <Sparkles
                size={18}
                className="text-violet-400"
              />
            </div>

            <p className="text-sm text-[#8A8FA3]">
              Track and recall your coding sessions
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="self-start sm:self-auto bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] px-5 py-2.5 rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 font-semibold shadow-[0_0_25px_-8px_rgba(139,92,246,0.7)]"
          >
            <Plus size={19} />
            New Project
          </button>

        </div>

        {/* Project Count */}
        {projects.length > 0 && (
          <div className="flex items-center gap-2 mb-5">
            <Folder
              size={16}
              className="text-cyan-400"
            />

            <span className="text-sm text-[#8A8FA3]">
              {projects.length}{' '}
              {projects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>
        )}

        {/* Empty State */}
        {projects.length === 0 ? (
          <div className="bg-[#12141F] border border-[#232838] rounded-xl py-16 px-6 text-center">

            <div className="mx-auto mb-5 h-16 w-16 rounded-xl bg-gradient-to-br from-violet-500/10 to-cyan-400/10 border border-[#2A3044] flex items-center justify-center">
              <Folder
                size={30}
                className="text-cyan-400"
              />
            </div>

            <h3 className="text-xl font-semibold text-[#EDEFF7] mb-2">
              No projects yet
            </h3>

            <p className="text-sm text-[#8A8FA3] mb-7">
              Create your first project to start tracking your coding context.
            </p>

            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] px-6 py-2.5 rounded-lg hover:opacity-90 transition-all font-semibold shadow-[0_0_25px_-8px_rgba(139,92,246,0.7)]"
            >
              Create Project
            </button>

          </div>
        ) : (

          /* Projects */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onClick={() =>
                  navigate(`/project/${project._id}`)
                }
              />
            ))}
          </div>
        )}

      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">

          <div className="bg-[#12141F] border border-[#2A3044] rounded-xl p-6 w-full max-w-md shadow-[0_20px_80px_-20px_rgba(0,0,0,0.8)]">

            {/* Modal Header */}
            <div className="flex items-center gap-3 mb-2">

              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-[#2A3044] flex items-center justify-center">
                <Folder
                  size={18}
                  className="text-cyan-400"
                />
              </div>

              <h2 className="text-xl font-semibold text-[#EDEFF7]">
                Create New Project
              </h2>

            </div>

            <p className="text-sm text-[#8A8FA3] mb-6">
              Start a new workspace for tracking your coding context.
            </p>

            <form onSubmit={handleCreateProject}>

              <label className="block text-sm font-medium text-[#B4B9CC] mb-1.5">
                Project name
              </label>

              <input
                type="text"
                placeholder="e.g., E-commerce Platform"
                value={newProjectName}
                onChange={(e) =>
                  setNewProjectName(e.target.value)
                }
                className="w-full px-2 py-2.5 bg-[#0A0C14] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all"
                required
              />

              {/* Buttons */}
              <div className="flex gap-3 mt-6">

                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-2.5 rounded-lg bg-[#1A1D2A] border border-[#2A3044] text-[#B4B9CC] hover:text-[#EDEFF7] hover:bg-[#232838] transition-all font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 px-6 py-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] hover:opacity-90 transition-all font-semibold shadow-[0_0_25px_-8px_rgba(139,92,246,0.7)]"
                >
                  Create
                </button>

              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}