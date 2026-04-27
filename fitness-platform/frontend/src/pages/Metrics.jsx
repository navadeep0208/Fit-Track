import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { metricsService } from '../services';

const ZONE_COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#7c3aed'];
const ZONE_LABELS = ['Zone 1 (50-60%)', 'Zone 2 (60-70%)', 'Zone 3 (70-80%)', 'Zone 4 (80-90%)', 'Zone 5 (90%+)'];

export default function Metrics() {
  const [metrics, setMetrics] = useState([]);
  const [summary, setSummary] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [mRes, sRes] = await Promise.all([metricsService.getAll(days), metricsService.getSummary()]);
        setMetrics(mRes.data);
        setSummary(sRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [days]);

  const chartData = metrics.map(m => ({
    date: new Date(m.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    heartRate: m.heartRate,
    cadence: m.cadence,
    steps: m.steps,
    performance: m.performanceScore,
    calories: m.calories,
  })).reverse();

  const zoneData = summary?.heartRateZones
    ? Object.entries(summary.heartRateZones).map(([key, val], i) => ({ name: ZONE_LABELS[i], value: val })).filter(z => z.value > 0)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Performance Metrics</h1>
          <p className="text-gray-500 mt-1">Track your heart rate, cadence, steps and more</p>
        </div>
        <select className="input w-auto" value={days} onChange={e => setDays(Number(e.target.value))}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg Heart Rate', value: summary?.avgHeartRate ? `${summary.avgHeartRate} bpm` : '—', icon: '❤️', color: 'bg-red-50 text-red-600' },
          { label: 'Avg Cadence', value: summary?.avgCadence ? `${summary.avgCadence} rpm` : '—', icon: '🔄', color: 'bg-blue-50 text-blue-600' },
          { label: 'Total Steps', value: summary?.totalSteps ? summary.totalSteps.toLocaleString() : '—', icon: '👣', color: 'bg-green-50 text-green-600' },
          { label: 'Avg Performance', value: summary?.avgPerformance ? `${summary.avgPerformance}/100` : '—', icon: '⚡', color: 'bg-purple-50 text-purple-600' },
        ].map(c => (
          <div key={c.label} className="card flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${c.color}`}>{c.icon}</div>
            <div>
              <p className="text-xs text-gray-500">{c.label}</p>
              <p className="text-lg font-bold text-gray-900">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" /></div>
      ) : metrics.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <span className="text-5xl block mb-3">📈</span>
          <p className="text-lg font-medium">No metrics data yet</p>
          <p className="text-sm">Log workouts with heart rate and steps to see metrics here</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Heart Rate Over Time */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">❤️ Heart Rate Trend</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Line type="monotone" dataKey="heartRate" stroke="#ef4444" strokeWidth={2} dot={false} name="Heart Rate (bpm)" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Performance Score */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">⚡ Performance Score</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="performance" fill="#6366f1" radius={[4, 4, 0, 0]} name="Score" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Steps Over Time */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">👣 Daily Steps</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => [v?.toLocaleString(), 'Steps']} />
                  <Bar dataKey="steps" fill="#10b981" radius={[4, 4, 0, 0]} name="Steps" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Heart Rate Zones */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">💓 Heart Rate Zones</h2>
              {zoneData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={zoneData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {zoneData.map((_, i) => <Cell key={i} fill={ZONE_COLORS[i % ZONE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v, name) => [v + ' sessions', name]} />
                    <Legend formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Log workouts with heart rate to see zones</div>
              )}
            </div>
          </div>

          {/* Raw data table */}
          <div className="card overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4">Detailed Metrics Log</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200">
                  {['Date', 'Heart Rate', 'Cadence', 'Steps', 'Calories', 'Performance', 'Source'].map(h => (
                    <th key={h} className="pb-3 pr-4 text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.map(m => (
                  <tr key={m._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 pr-4 text-gray-700">{new Date(m.date).toLocaleDateString()}</td>
                    <td className="py-3 pr-4">{m.heartRate ? `${m.heartRate} bpm` : '—'}</td>
                    <td className="py-3 pr-4">{m.cadence ? `${m.cadence} rpm` : '—'}</td>
                    <td className="py-3 pr-4">{m.steps ? m.steps.toLocaleString() : '—'}</td>
                    <td className="py-3 pr-4">{m.calories ? `${m.calories} kcal` : '—'}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full">
                          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${m.performanceScore}%` }} />
                        </div>
                        <span>{m.performanceScore}</span>
                      </div>
                    </td>
                    <td className="py-3">{m.source === 'device' ? <span className="badge-blue">Device</span> : <span className="badge-green">Manual</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
