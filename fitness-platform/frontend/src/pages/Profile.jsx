import { useEffect, useState } from 'react';
import { userService } from '../services';
import { useAuth } from '../context/AuthContext';

const GOALS = ['Lose Weight', 'Build Muscle', 'Improve Endurance', 'Increase Flexibility', 'General Fitness', 'Train for Competition'];
const WORKOUT_TYPES = ['Running', 'Cycling', 'Weight Training', 'Yoga', 'Swimming', 'HIIT', 'Walking'];
const DEVICES = [
  { deviceName: 'Apple Watch', deviceType: 'smartwatch' },
  { deviceName: 'Fitbit', deviceType: 'fitness-band' },
  { deviceName: 'Garmin', deviceType: 'smartwatch' },
  { deviceName: 'Samsung Galaxy Watch', deviceType: 'smartwatch' },
  { deviceName: 'Mi Band', deviceType: 'fitness-band' },
];

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', age: '', weight: '', height: '', fitnessLevel: 'beginner', fitnessGoals: [], preferences: { workoutTypes: [], preferredDuration: 30 }, deviceConnections: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await userService.getProfile();
        if (res.data.profile) {
          const p = res.data.profile;
          setForm({
            name: res.data.user?.name || '',
            age: p.age || '',
            weight: p.weight || '',
            height: p.height || '',
            fitnessLevel: p.fitnessLevel || 'beginner',
            fitnessGoals: p.fitnessGoals || [],
            preferences: p.preferences || { workoutTypes: [], preferredDuration: 30 },
            deviceConnections: p.deviceConnections || [],
          });
        } else {
          setForm(f => ({ ...f, name: user?.name || '' }));
        }
        setProfile(res.data.profile);
      } catch (e) { setError('Failed to load profile'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const toggleGoal = (g) => setForm(f => ({ ...f, fitnessGoals: f.fitnessGoals.includes(g) ? f.fitnessGoals.filter(x => x !== g) : [...f.fitnessGoals, g] }));
  const toggleWorkoutType = (t) => setForm(f => ({ ...f, preferences: { ...f.preferences, workoutTypes: f.preferences.workoutTypes.includes(t) ? f.preferences.workoutTypes.filter(x => x !== t) : [...f.preferences.workoutTypes, t] } }));
  const toggleDevice = (device) => {
    setForm(f => {
      const exists = f.deviceConnections.find(d => d.deviceName === device.deviceName);
      return {
        ...f, deviceConnections: exists
          ? f.deviceConnections.filter(d => d.deviceName !== device.deviceName)
          : [...f.deviceConnections, { ...device, connected: true }]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await userService.updateProfile(form);
      setSuccess('Profile saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Failed to save profile'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your Profile</h1>
        <p className="text-gray-500 mt-1">Set up your fitness goals and preferences so we can personalize your experience</p>
      </div>

      {success && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Age</label>
              <input type="number" className="input" placeholder="25" min="10" max="100" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
            </div>
            <div>
              <label className="label">Weight (kg)</label>
              <input type="number" className="input" placeholder="70" step="0.1" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} />
            </div>
            <div>
              <label className="label">Height (cm)</label>
              <input type="number" className="input" placeholder="170" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
            </div>
          </div>
          <div className="mt-4">
            <label className="label">Fitness Level</label>
            <div className="grid grid-cols-3 gap-3">
              {['beginner', 'intermediate', 'advanced'].map(level => (
                <button key={level} type="button" onClick={() => setForm({ ...form, fitnessLevel: level })}
                  className={`py-3 rounded-lg border-2 font-medium capitalize transition-all text-sm ${form.fitnessLevel === level ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                  {level === 'beginner' ? '🌱' : level === 'intermediate' ? '🔥' : '⚡'} {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fitness Goals */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Fitness Goals</h2>
          <p className="text-sm text-gray-500 mb-3">Select all that apply</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {GOALS.map(g => (
              <button key={g} type="button" onClick={() => toggleGoal(g)}
                className={`p-3 rounded-lg border-2 text-sm font-medium text-left transition-all ${form.fitnessGoals.includes(g) ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                {form.fitnessGoals.includes(g) ? '✅' : '○'} {g}
              </button>
            ))}
          </div>
        </div>

        {/* Preferences */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Workout Preferences</h2>
          <div className="mb-4">
            <label className="label">Preferred Workout Types</label>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_TYPES.map(t => (
                <button key={t} type="button" onClick={() => toggleWorkoutType(t)}
                  className={`px-3 py-2 rounded-lg border text-sm transition-all ${form.preferences.workoutTypes.includes(t) ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Preferred Session Duration: {form.preferences.preferredDuration} minutes</label>
            <input type="range" min="15" max="120" step="5" className="w-full accent-primary-600"
              value={form.preferences.preferredDuration}
              onChange={e => setForm({ ...form, preferences: { ...form.preferences, preferredDuration: Number(e.target.value) } })} />
            <div className="flex justify-between text-xs text-gray-400 mt-1"><span>15 min</span><span>120 min</span></div>
          </div>
        </div>

        {/* Device Connections */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-2">Device Connections</h2>
          <p className="text-sm text-gray-500 mb-4">Connect your wearable devices for automatic workout sync</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {DEVICES.map(d => {
              const connected = form.deviceConnections.find(dc => dc.deviceName === d.deviceName);
              return (
                <button key={d.deviceName} type="button" onClick={() => toggleDevice(d)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${connected ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <span className="text-2xl">{d.deviceType === 'smartwatch' ? '⌚' : '📟'}</span>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{d.deviceName}</p>
                    <p className="text-xs text-gray-500 capitalize">{d.deviceType}</p>
                  </div>
                  {connected && <span className="ml-auto badge-green">Connected</span>}
                </button>
              );
            })}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary px-8 py-3">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
