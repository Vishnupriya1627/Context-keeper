import { Folder, Clock, Calendar, ArrowUpRight } from 'lucide-react';

export default function ProjectCard({ project, onClick }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      onClick={onClick}
      className="group relative bg-[#12141F] rounded-xl p-5 border border-[#232838] hover:border-[#3A4058] hover:bg-[#141723] transition-all duration-200 cursor-pointer hover:shadow-[0_0_35px_-18px_rgba(139,92,246,0.7)]"
    >
      {/* Top accent */}
      <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="flex items-start gap-4">

        {/* Project Icon */}
        <div className="h-11 w-11 shrink-0 rounded-lg bg-gradient-to-br from-violet-500/15 to-cyan-400/15 border border-[#2A3044] flex items-center justify-center group-hover:border-[#3A4058] transition-all">
          <Folder
            className="text-cyan-400"
            size={22}
          />
        </div>

        {/* Project Details */}
        <div className="flex-1 min-w-0">

          {/* Name + Arrow */}
          <div className="flex items-start justify-between gap-3 mb-3">

            <h3 className="text-lg font-semibold text-[#EDEFF7] truncate group-hover:text-white transition-colors">
              {project.name}
            </h3>

            <ArrowUpRight
              size={17}
              className="shrink-0 text-[#565B70] group-hover:text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
            />

          </div>

          {/* Stats */}
          <div className="space-y-2.5 text-sm">

            <div className="flex items-center gap-2 text-[#8A8FA3]">
              <Clock
                size={15}
                className="text-violet-400 shrink-0"
              />

              <span>
                {project.sessionCount || 0}{' '}
                {project.sessionCount === 1
                  ? 'session'
                  : 'sessions'}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[#8A8FA3]">
              <Calendar
                size={15}
                className="text-cyan-400 shrink-0"
              />

              <span>
                Updated {formatDate(project.updatedAt)}
              </span>
            </div>

          </div>

        </div>
      </div>

      {/* Bottom indicator */}
      <div className="mt-5 pt-4 border-t border-[#232838] flex items-center justify-between">

        <span className="text-[11px] uppercase tracking-wider text-[#565B70] font-mono">
          Project Context
        </span>

        <span className="text-xs text-[#8A8FA3] group-hover:text-cyan-400 transition-colors">
          Open →
        </span>

      </div>
    </div>
  );
}