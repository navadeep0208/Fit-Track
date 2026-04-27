import { useEffect, useState } from 'react';
import { planService } from '../services';

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', description: '', exercises: [{ name: '', sets: '', reps: '', duration: '', restTime: '' }], schedule: { daysPerWeek: 3, days: [] } });

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const load = async () => {
    try { const res = await planService.getAll(); setPlans(res.data); }
    catch (e) { setError('Failed to load plans'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleGenerate = async () => {
    setGenerating(true); setError('');
    try {
      await planService.generate();
      setSuccess('AI plan generated based on your fitness level!');
      load();
      setTimeout(() => setSuccess(''), 4000);
    } catch (e) { setError(e.response?.data?.message || 'Generation failed'); }
    finally { setGenerating(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this plan?')) return;
    try { await planService.delete(id); load(); } catch (e) { setError('Delete failed'); }
  };

  const addExercise = () => setForm({ ...form, exercises: [...form.exercises, { name: '', sets: '', reps: '', duration: '', restTime: '' }] });
  const updateExercise = (i, field, val) => {
    const exs = [...form.exercises]; exs[i][field] = val; setForm({ ...form, exercises: exs });
  };
  const removeExercise = (i) => setForm({ ...form, exercises: form.exercises.filter((_, idx) => idx !== i) });

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await planService.create(form);
      setSuccess('Plan created!'); setShowCreate(false);
      load(); setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Failed to create plan'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workout Plans</h1>
          <p className="text-gray-500 mt-1">AI-generated and custom training programs</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleGenerate} disabled={generating} className="btn-secondary flex items-center gap-2">
            {generating ? '⏳ Generating...' : '🤖 Generate AI Plan'}
          </button>
          <button onClick={() => setShowCreate(!showCreate)} className="btn-primary">
            {showCreate ? '✕ Cancel' : '+ Create Plan'}
          </button>
        </div>
      </div>

      {success && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Create Form */}
      {showCreate && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Create Custom Plan</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Plan Title *</label>
                <input className="input" placeholder="My Strength Plan" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className="label">Days per Week</label>
                <select className="input" value={form.schedule.daysPerWeek} onChange={e => setForm({ ...form, schedule: { ...form.schedule, daysPerWeek: Number(e.target.value) } })}>
                  {[1,2,3,4,5,6,7].map(d => <option key={d} value={d}>{d} days</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input" rows="2" placeholder="What is this plan for?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Training Days</label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map(d => (
                  <button key={d} type="button"
                    onClick={() => setForm({ ...form, schedule: { ...form.schedule, days: form.schedule.days.includes(d) ? form.schedule.days.filter(x => x !== d) : [...form.schedule.days, d] } })}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${form.schedule.days.includes(d) ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    {d.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="label mb-0">Exercises</label>
                <button type="button" onClick={addExercise} className="text-primary-600 text-sm hover:underline">+ Add Exercise</button>
              </div>
              <div className="space-y-3">
                {form.exercises.map((ex, i) => (
                  <div key={i} className="grid grid-cols-6 gap-2 p-3 bg-gray-50 rounded-lg">
                    <input className="input col-span-2" placeholder="Exercise name" value={ex.name} onChange={e => updateExercise(i, 'name', e.target.value)} />
                    <input className="input" type="number" placeholder="Sets" value={ex.sets} onChange={e => updateExercise(i, 'sets', e.target.value)} />
                    <input className="input" type="number" placeholder="Reps" value={ex.reps} onChange={e => updateExercise(i, 'reps', e.target.value)} />
                    <input className="input" type="number" placeholder="Rest (s)" value={ex.restTime} onChange={e => updateExercise(i, 'restTime', e.target.value)} />
                    <button type="button" onClick={() => removeExercise(i)} className="text-red-400 hover:text-red-600 text-sm">Remove</button>
                  </div>
                ))}
              </div>
            </div>
            <button type="submit" className="btn-primary">Save Plan</button>
          </form>
        </div>
      )}

      {/* Plans Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" /></div>
      ) : plans.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <span className="text-5xl block mb-3">📋</span>
          <p className="text-lg font-medium">No plans yet</p>
          <p className="text-sm">Click "Generate AI Plan" to get a personalized workout plan based on your profile</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {plans.map(plan => (
            <div key={plan._id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-semibold text-gray-900">{plan.title}</h3>
                    {plan.isAIGenerated && <span className="badge-blue">🤖 AI</span>}
                    {plan.coachId && <span className="badge-green">👨‍🏫 Coach</span>}
                  </div>
                  {plan.description && <p className="text-sm text-gray-500 mt-1">{plan.description}</p>}
                </div>
                <button onClick={() => handleDelete(plan._id)} className="text-gray-300 hover:text-red-500 p-1">🗑️</button>
              </div>

              <div className="flex gap-4 text-sm text-gray-600 mb-3">
                <span>🗓️ {plan.schedule?.daysPerWeek || 0} days/week</span>
                <span>💪 {plan.exercises?.length || 0} exercises</span>
              </div>

              {plan.schedule?.days?.length > 0 && (
                <div className="flex gap-1 mb-3">
                  {plan.schedule.days.map(d => <span key={d} className="px-2 py-0.5 bg-primary-50 text-primary-700 text-xs rounded">{d.slice(0, 3)}</span>)}
                </div>
              )}

              <button onClick={() => setExpandedPlan(expandedPlan === plan._id ? null : plan._id)}
                className="text-primary-600 text-sm hover:underline">
                {expandedPlan === plan._id ? '▲ Hide exercises' : '▼ Show exercises'}
              </button>

              {expandedPlan === plan._id && (
                <div className="mt-3 space-y-2">
                  {plan.exercises?.map((ex, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                      <span className="font-medium text-gray-800">{ex.name}</span>
                      <span className="text-gray-500">
                        {ex.sets && ex.reps ? `${ex.sets}×${ex.reps}` : ''}{ex.duration ? ` ${ex.duration}min` : ''}{ex.restTime ? ` | ${ex.restTime}s rest` : ''}
                      </span>
                    </div>
                  ))}
                  {plan.recommendations?.length > 0 && (
                    <div className="mt-3 p-3 bg-amber-50 rounded-lg">
                      <p className="text-xs font-semibold text-amber-800 mb-2">💡 Recommendations</p>
                      {plan.recommendations.map((r, i) => <p key={i} className="text-xs text-amber-700 mb-1">• {r}</p>)}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
