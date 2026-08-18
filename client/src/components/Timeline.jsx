import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  format,
  subDays,
  eachDayOfInterval,
  startOfDay,
} from 'date-fns';
import {
  Calendar,
  TrendingUp,
  Code,
  Clock,
} from 'lucide-react';

export default function Timeline({ sessions }) {
  // Generate activity data for the last 30 days
  const activityData = useMemo(() => {
    const last30Days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date(),
    });

    return last30Days.map((day) => {
      const dayStart = startOfDay(day);

      const sessionsOnDay = sessions.filter((session) => {
        const sessionDate = startOfDay(
          new Date(session.createdAt)
        );

        return sessionDate.getTime() === dayStart.getTime();
      });

      return {
        date: format(day, 'MMM dd'),
        sessions: sessionsOnDay.length,
        fullDate: format(day, 'yyyy-MM-dd'),
      };
    });
  }, [sessions]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalSessions = sessions.length;

    const last7Days = sessions.filter(
      (s) => new Date(s.createdAt) > subDays(new Date(), 7)
    ).length;

    const avgPerWeek =
      sessions.length > 0
        ? (sessions.length / 4).toFixed(1)
        : 0;

    return {
      total: totalSessions,
      last7Days,
      avgPerWeek,
    };
  }, [sessions]);

  // Activity level
  const getActivityColor = (count) => {
    if (count === 0) return 'bg-[#1A1D2A] border-[#232838]';
    if (count === 1) return 'bg-violet-500/30 border-violet-500/20';
    if (count === 2) return 'bg-violet-500/60 border-violet-500/30';
    if (count >= 3) return 'bg-cyan-400 border-cyan-300/50';

    return 'bg-[#1A1D2A] border-[#232838]';
  };

  return (
    <div className="space-y-6">

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Total Sessions */}
        <div className="bg-[#12141F] rounded-xl p-5 border border-[#232838] hover:border-[#343A52] transition-all">

          <div className="flex items-center justify-between mb-4">

            <div className="h-10 w-10 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
              <Code
                className="text-violet-400"
                size={19}
              />
            </div>

            <span className="text-[10px] uppercase tracking-wider text-[#565B70] font-mono">
              All time
            </span>

          </div>

          <p className="text-sm text-[#8A8FA3] mb-1">
            Total Sessions
          </p>

          <p className="text-3xl font-semibold text-[#EDEFF7]">
            {stats.total}
          </p>

        </div>

        {/* Last 7 Days */}
        <div className="bg-[#12141F] rounded-xl p-5 border border-[#232838] hover:border-[#343A52] transition-all">

          <div className="flex items-center justify-between mb-4">

            <div className="h-10 w-10 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
              <TrendingUp
                className="text-cyan-400"
                size={19}
              />
            </div>

            <span className="text-[10px] uppercase tracking-wider text-[#565B70] font-mono">
              Recent
            </span>

          </div>

          <p className="text-sm text-[#8A8FA3] mb-1">
            Last 7 Days
          </p>

          <p className="text-3xl font-semibold text-[#EDEFF7]">
            {stats.last7Days}
          </p>

        </div>

        {/* Average */}
        <div className="bg-[#12141F] rounded-xl p-5 border border-[#232838] hover:border-[#343A52] transition-all">

          <div className="flex items-center justify-between mb-4">

            <div className="h-10 w-10 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
              <Clock
                className="text-violet-400"
                size={19}
              />
            </div>

            <span className="text-[10px] uppercase tracking-wider text-[#565B70] font-mono">
              Estimate
            </span>

          </div>

          <p className="text-sm text-[#8A8FA3] mb-1">
            Avg Per Week
          </p>

          <p className="text-3xl font-semibold text-[#EDEFF7]">
            {stats.avgPerWeek}
          </p>

        </div>

      </div>

      {/* Activity Graph */}
      <div className="bg-[#12141F] rounded-xl p-6 border border-[#232838]">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">

          <div>
            <h3 className="text-lg font-semibold text-[#EDEFF7] flex items-center gap-2">
              <TrendingUp
                className="text-cyan-400"
                size={19}
              />
              Activity Over Time
            </h3>

            <p className="text-xs text-[#8A8FA3] mt-1">
              Coding sessions over the last 30 days
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#8A8FA3]">
            <div className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
            Sessions
          </div>

        </div>

        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={activityData}>

            <defs>
              <linearGradient
                id="activityGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#8B5CF6"
                  stopOpacity={0.35}
                />

                <stop
                  offset="100%"
                  stopColor="#22D3EE"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#232838"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tick={{
                fontSize: 11,
                fill: '#565B70',
              }}
              axisLine={false}
              tickLine={false}
              interval={4}
            />

            <YAxis
              allowDecimals={false}
              tick={{
                fontSize: 11,
                fill: '#565B70',
              }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#12141F',
                border: '1px solid #2A3044',
                borderRadius: '8px',
                color: '#EDEFF7',
                padding: '10px 12px',
                boxShadow:
                  '0 10px 30px rgba(0,0,0,0.35)',
              }}
              labelStyle={{
                color: '#8A8FA3',
                marginBottom: '4px',
              }}
              itemStyle={{
                color: '#22D3EE',
              }}
              cursor={{
                stroke: '#343A52',
              }}
            />

            <Area
              type="monotone"
              dataKey="sessions"
              stroke="#22D3EE"
              fill="url(#activityGradient)"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                stroke: '#0A0C14',
                strokeWidth: 2,
                fill: '#22D3EE',
              }}
            />

          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Contribution Heatmap */}
      <div className="bg-[#12141F] rounded-xl p-6 border border-[#232838]">

        <div className="flex items-center justify-between mb-6">

          <div>
            <h3 className="text-lg font-semibold text-[#EDEFF7] flex items-center gap-2">
              <Calendar
                className="text-violet-400"
                size={19}
              />
              Contribution Heatmap
            </h3>

            <p className="text-xs text-[#8A8FA3] mt-1">
              Your coding activity across the last 30 days
            </p>
          </div>

        </div>

        <div className="grid grid-cols-10 gap-2">

          {activityData.map((day, idx) => (
            <div
              key={idx}
              className={`aspect-square rounded-md border ${getActivityColor(
                day.sessions
              )} transition-all hover:scale-110 hover:shadow-[0_0_12px_rgba(139,92,246,0.4)] cursor-pointer`}
              title={`${day.date}: ${day.sessions} session(s)`}
            />
          ))}

        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 mt-5 text-xs text-[#8A8FA3]">

          <span>Less</span>

          <div className="flex gap-1.5">

            <div className="w-3.5 h-3.5 bg-[#1A1D2A] border border-[#232838] rounded" />

            <div className="w-3.5 h-3.5 bg-violet-500/30 border border-violet-500/20 rounded" />

            <div className="w-3.5 h-3.5 bg-violet-500/60 border border-violet-500/30 rounded" />

            <div className="w-3.5 h-3.5 bg-cyan-400 border border-cyan-300/50 rounded" />

          </div>

          <span>More</span>

        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-[#12141F] rounded-xl p-6 border border-[#232838]">

        <div className="mb-5">
          <h3 className="text-lg font-semibold text-[#EDEFF7]">
            Recent Activity
          </h3>

          <p className="text-xs text-[#8A8FA3] mt-1">
            Your latest coding sessions
          </p>
        </div>

        <div className="space-y-1">

          {sessions.slice(0, 5).map((session, index) => (
            <div
              key={session._id}
              className="group flex items-start gap-4 py-3.5 border-b border-[#232838] last:border-0"
            >

              {/* Timeline Indicator */}
              <div className="flex flex-col items-center pt-1">

                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    index === 0
                      ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]'
                      : 'bg-violet-500'
                  }`}
                />

              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">

                <p className="font-medium text-sm text-[#EDEFF7] group-hover:text-cyan-300 transition-colors">
                  {session.description}
                </p>

                <p className="text-xs text-[#565B70] mt-1">
                  {format(
                    new Date(session.createdAt),
                    'MMM dd, yyyy • h:mm a'
                  )}
                </p>

              </div>

            </div>
          ))}

          {sessions.length === 0 && (
            <div className="text-center py-8">

              <Code
                size={28}
                className="mx-auto mb-3 text-[#565B70]"
              />

              <p className="text-sm text-[#8A8FA3]">
                No activity recorded yet.
              </p>

            </div>
          )}

        </div>
      </div>

    </div>
  );
}