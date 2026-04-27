import { useEffect, useState } from 'react';
import { workoutService } from '../services';

const WORKOUT_TYPES = ['Running', 'Cycling', 'Walking', 'Weight Training', 'Swimming', 'Yoga', 'HIIT', 'Other'];

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [form, setForm] = useState({ type: 'Running', duration: '', calories: '', distance: '', notes: '', date: new Date().toISOString().split('T')[0], metrics: { avgHeartRate: '', steps: '', cadence: '' } });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const res = await workoutService.getAll({ limit: 50 });
      setWorkouts(res.data.workouts);
    } catch (e) { setError('Failed to load workouts'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        metrics: {
          avgHeartRate: Number(form.metrics.avgHeartRate) || undefined,
          steps: Number(form.metrics.steps) || undefined,
          cadence: Number(form.metrics.cadence) || undefined,
        },
      };
      await workoutService.log(payload);
      setSuccess('Workout logged!');
      setShowForm(false);
      setForm({ type: 'Running', duration: '', calories: '', distance: '', notes: '', date: new Date().toISOString().split('T')[0], metrics: { avgHeartRate: '', steps: '', cadence: '' } });
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Failed to log workout'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this workout?')) return;
    try { await workoutService.delete(id); load(); } catch (e) { setError('Failed to delete'); }
  };

  const handleSync = async (deviceType) => {
    setSyncing(true);
    setError('');
    try {
      await workoutService.syncDevice({ deviceType, deviceName: deviceType === 'smartwatch' ? 'Smart Watch' : 'Fitness Band' });
      setSuccess(`Synced from ${deviceType}!`);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError('Sync failed'); }
    finally { setSyncing(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workouts</h1>
          <p className="text-gray-500 mt-1">Log and track your training sessions</p>
        </div>
        <div className="flex gap-3">
          <div className="relative group">
            <button className="btn-secondary flex items-center gap-2" disabled={syncing}>
              {syncing ? '⏳ Syncing...' : '📡 Sync Device'}
            </button>
            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg hidden group-hover:block z-10 w-44">
              <button onClick={() => handleSync('smartwatch')} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50">⌚ Smart Watch</button>
              <button onClick={() => handleSync('fitness-band')} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50">📟 Fitness Band</button>
            </div>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            {showForm ? '✕ Cancel' : '+ Log Workout'}
          </button>
        </div>
      </div>

      {success && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Log form */}
      {showForm && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Log New Workout</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Workout Type</label>
                <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {WORKOUT_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <label className="label">Duration (minutes) *</label>
                <input type="number" className="input" placeholder="30" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} required min="1" />
              </div>
              <div>
                <label className="label">Calories Burned</label>
                <input type="number" className="input" placeholder="250" value={form.calories} onChange={e => setForm({ ...form, calories: e.target.value })} />
              </div>
              <div>
                <label className="label">Distance (km)</label>
                <input type="number" className="input" placeholder="5" step="0.1" value={form.distance} onChange={e => setForm({ ...form, distance: e.target.value })} />
              </div>
            </div>
            <div className="border-t pt-4">
              <p className="text-sm font-medium text-gray-700 mb-3">Optional Metrics</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="label">Avg Heart Rate (bpm)</label>
                  <input type="number" className="input" placeholder="140" value={form.metrics.avgHeartRate} onChange={e => setForm({ ...form, metrics: { ...form.metrics, avgHeartRate: e.target.value } })} />
                </div>
                <div>
                  <label className="label">Steps</label>
                  <input type="number" className="input" placeholder="8000" value={form.metrics.steps} onChange={e => setForm({ ...form, metrics: { ...form.metrics, steps: e.target.value } })} />
                </div>
                <div>
                  <label className="label">Cadence (rpm)</label>
                  <input type="number" className="input" placeholder="85" value={form.metrics.cadence} onChange={e => setForm({ ...form, metrics: { ...form.metrics, cadence: e.target.value } })} />
                </div>
              </div>
            </div>
            <div>
              <label className="label">Notes</label>
              <textarea className="input" rows="2" placeholder="How did it go?" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary">Save Workout</button>
          </form>
        </div>
      )}

      {/* Workout list */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading workouts...</div>
      ) : workouts.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <span className="text-5xl block mb-3">🏋️</span>
          <p className="text-lg font-medium">No workouts yet</p>
          <p className="text-sm">Click "Log Workout" or sync your device to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {workouts.map(w => (
            <div key={w._id} className="card flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                {w.type === 'Running' ? '🏃' : w.type === 'Cycling' ? '🚴' : w.type === 'Swimming' ? '🏊' : w.type === 'Yoga' ? '🧘' : '💪'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 capitalize">{w.type}</h3>
                  {w.source === 'device' && <span className="badge-blue">Device Sync</span>}
                </div>
                <p className="text-sm text-gray-500">{new Date(w.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                {w.notes && <p className="text-xs text-gray-400 mt-1">{w.notes}</p>}
              </div>
              <div className="flex gap-6 text-center text-sm">
                <div><p className="font-semibold text-gray-900">{w.duration}</p><p className="text-gray-400 text-xs">min</p></div>
                <div><p className="font-semibold text-gray-900">{w.calories || '—'}</p><p className="text-gray-400 text-xs">kcal</p></div>
                <div><p className="font-semibold text-gray-900">{w.distance || '—'}</p><p className="text-gray-400 text-xs">km</p></div>
                {w.metrics?.avgHeartRate && <div><p className="font-semibold text-gray-900">{w.metrics.avgHeartRate}</p><p className="text-gray-400 text-xs">bpm</p></div>}
              </div>
              <button onClick={() => handleDelete(w._id)} className="text-gray-300 hover:text-red-500 transition-colors p-2">🗑️</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
