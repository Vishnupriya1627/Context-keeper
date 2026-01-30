import { Folder, Clock, Calendar } from 'lucide-react';

export default function ProjectCard({ project, onClick }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all cursor-pointer border border-gray-200 hover:border-blue-400"
    >
      <div className="flex items-start gap-4">
        <div className="p-3 bg-blue-100 rounded-lg">
          <Folder className="text-blue-600" size={24} />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {project.name}
          </h3>
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>{project.sessionCount || 0} sessions</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>Last updated: {formatDate(project.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}