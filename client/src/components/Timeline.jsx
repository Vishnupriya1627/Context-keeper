import { useMemo } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, eachDayOfInterval, startOfDay } from 'date-fns';
import { Calendar, TrendingUp, Code, Clock } from 'lucide-react';

export default function Timeline({ sessions }) {
  // Generate activity data for the last 30 days
  const activityData = useMemo(() => {
    const last30Days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date()
    });

    return last30Days.map(day => {
      const dayStart = startOfDay(day);
      const sessionsOnDay = sessions.filter(session => {
        const sessionDate = startOfDay(new Date(session.createdAt));
        return sessionDate.getTime() === dayStart.getTime();
      });

      return {
        date: format(day, 'MMM dd'),
        sessions: sessionsOnDay.length,
        fullDate: format(day, 'yyyy-MM-dd')
      };
    });
  }, [sessions]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalSessions = sessions.length;
    const last7Days = sessions.filter(s => 
      new Date(s.createdAt) > subDays(new Date(), 7)
    ).length;
    const avgPerWeek = sessions.length > 0 
      ? (sessions.length / 4).toFixed(1) 
      : 0;

    return {
      total: totalSessions,
      last7Days,
      avgPerWeek
    };
  }, [sessions]);

  // Get activity level for heatmap
  const getActivityColor = (count) => {
    if (count === 0) return 'bg-gray-100';
    if (count === 1) return 'bg-blue-200';
    if (count === 2) return 'bg-blue-400';
    if (count >= 3) return 'bg-blue-600';
    return 'bg-gray-100';
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Code className="text-blue-600" size={20} />
            </div>
            <span className="text-gray-600 text-sm">Total Sessions</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="text-green-600" size={20} />
            </div>
            <span className="text-gray-600 text-sm">Last 7 Days</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.last7Days}</p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Clock className="text-purple-600" size={20} />
            </div>
            <span className="text-gray-600 text-sm">Avg Per Week</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.avgPerWeek}</p>
        </div>
      </div>

      {/* Activity Graph */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="text-blue-600" size={20} />
          Activity Over Time
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={activityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              stroke="#888"
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              stroke="#888"
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '8px'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="sessions" 
              stroke="#3b82f6" 
              fill="#93c5fd" 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Heatmap */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Calendar className="text-blue-600" size={20} />
          Contribution Heatmap
        </h3>
        <div className="grid grid-cols-10 gap-2">
          {activityData.map((day, idx) => (
            <div
              key={idx}
              className={`aspect-square rounded ${getActivityColor(day.sessions)} transition-all hover:scale-110 cursor-pointer`}
              title={`${day.date}: ${day.sessions} session(s)`}
            />
          ))}
        </div>
        <div className="flex items-center gap-4 mt-4 text-sm text-gray-600">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-4 h-4 bg-gray-100 rounded"></div>
            <div className="w-4 h-4 bg-blue-200 rounded"></div>
            <div className="w-4 h-4 bg-blue-400 rounded"></div>
            <div className="w-4 h-4 bg-blue-600 rounded"></div>
          </div>
          <span>More</span>
        </div>
      </div>

      {/* Recent Activity List */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {sessions.slice(0, 5).map((session) => (
            <div key={session._id} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{session.description}</p>
                <p className="text-sm text-gray-500">
                  {format(new Date(session.createdAt), 'MMM dd, yyyy • h:mm a')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}