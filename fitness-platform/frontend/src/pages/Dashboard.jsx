import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { workoutService, metricsService, planService } from '../services';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [plans, setPlans] = useState([]);
  const [recentWorkouts, setRecentWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, metricsRes, plansRes, workoutsRes] = await Promise.all([
          workoutService.getStats(),
          metricsService.getSummary(),
          planService.getAll(),
          workoutService.getAll({ limit: 5 }),
        ]);
        setStats(statsRes.data);
        setMetrics(metricsRes.data);
        setPlans(plansRes.data);
        setRecentWorkouts(workoutsRes.data.workouts);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" /></div>;

  const summaryCards = [
    { label: 'Total Workouts', value: stats?.totalWorkouts || 0, icon: '🏋️', color: 'text-blue-600 bg-blue-50' },
    { label: 'This Week', value: stats?.weekWorkouts || 0, icon: '📅', color: 'text-green-600 bg-green-50' },
    { label: 'Total Calories', value: `${(stats?.totalCalories || 0).toLocaleString()} kcal`, icon: '🔥', color: 'text-orange-600 bg-orange-50' },
    { label: 'Avg Performance', value: `${metrics?.avgPerformance || 0}/100`, icon: '⚡', color: 'text-purple-600 bg-purple-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name} 👋</h1>
        <p className="text-gray-500 mt-1">Here's your fitness overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(card => (
          <div key={card.label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${card.color}`}>{card.icon}</div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Chart */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Weekly Activity</h2>
          {stats?.weeklyData?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.weeklyData}>
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={v => v.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v, name) => [v, name === 'totalCalories' ? 'Calories' : 'Duration (min)']} />
                <Bar dataKey="totalCalories" fill="#6366f1" radius={[4,4,0,0]} name="Calories" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-gray-400">
              <span className="text-4xl mb-2">📊</span>
              <p>No workout data yet</p>
              <Link to="/workouts" className="text-primary-600 text-sm mt-2 hover:underline">Log your first workout →</Link>
            </div>
          )}
        </div>

        {/* Metrics Summary */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Performance Metrics</h2>
          <div className="space-y-3">
            {[
              { label: 'Avg Heart Rate', value: metrics?.avgHeartRate ? `${metrics.avgHeartRate} bpm` : '—', icon: '❤️' },
              { label: 'Avg Cadence', value: metrics?.avgCadence ? `${metrics.avgCadence} rpm` : '—', icon: '🔄' },
              { label: 'Total Steps', value: metrics?.totalSteps ? metrics.totalSteps.toLocaleString() : '—', icon: '👣' },
              { label: 'Total Calories Burned', value: metrics?.totalCalories ? `${metrics.totalCalories.toLocaleString()} kcal` : '—', icon: '🔥' },
            ].map(m => (
              <div key={m.label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="text-gray-600 text-sm">{m.icon} {m.label}</span>
                <span className="font-semibold text-gray-900">{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Workouts */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Recent Workouts</h2>
            <Link to="/workouts" className="text-primary-600 text-sm hover:underline">View all →</Link>
          </div>
          {recentWorkouts.length > 0 ? (
            <div className="space-y-3">
              {recentWorkouts.map(w => (
                <div key={w._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="text-2xl">🏃</span>
                  <div className="flex-1">
                    <p className="font-medium capitalize text-gray-900">{w.type}</p>
                    <p className="text-xs text-gray-500">{new Date(w.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{w.duration} min</p>
                    <p className="text-xs text-gray-500">{w.calories} kcal</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <span className="text-4xl block mb-2">🏋️</span>
              <p>No workouts logged yet</p>
            </div>
          )}
        </div>

        {/* Active Plans */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Active Plans</h2>
            <Link to="/plans" className="text-primary-600 text-sm hover:underline">View all →</Link>
          </div>
          {plans.length > 0 ? (
            <div className="space-y-3">
              {plans.slice(0, 3).map(p => (
                <div key={p._id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900">{p.title}</p>
                    {p.isAIGenerated && <span className="badge-blue">AI Generated</span>}
                    {p.coachId && <span className="badge-green">Coach Plan</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{p.exercises?.length || 0} exercises · {p.schedule?.daysPerWeek || 0} days/week</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <span className="text-4xl block mb-2">📋</span>
              <p>No plans yet</p>
              <Link to="/plans" className="text-primary-600 text-sm mt-2 hover:underline block">Generate a plan →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
