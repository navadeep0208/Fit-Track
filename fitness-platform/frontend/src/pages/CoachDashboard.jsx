import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { coachService, planService } from '../services';

export default function CoachDashboard() {
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientWorkouts, setClientWorkouts] = useState([]);
  const [clientMetrics, setClientMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [planForm, setPlanForm] = useState({ userId: '', title: '', description: '', exercises: [{ name: '', sets: '', reps: '' }], schedule: { daysPerWeek: 3 } });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const notify = (msg, isErr = false) => { isErr ? setError(msg) : setSuccess(msg); setTimeout(() => { setSuccess(''); setError(''); }, 3000); };

  const load = async () => {
    try { const res = await coachService.getClients(); setClients(res.data); }
    catch (e) { setError('Failed to load clients'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const selectClient = async (assignment) => {
    setSelectedClient(assignment);
    try {
      const [wRes, mRes] = await Promise.all([coachService.getClientWorkouts(assignment.userId._id), coachService.getClientMetrics(assignment.userId._id)]);
      setClientWorkouts(wRes.data); setClientMetrics(mRes.data);
    } catch (e) { notify('Failed to load client data', true); }
  };

  const handleSearch = async () => {
    if (!searchQ.trim()) return;
    setSearching(true);
    try { const res = await coachService.searchUsers(searchQ); setSearchResults(res.data); }
    catch (e) { notify('Search failed', true); }
    finally { setSearching(false); }
  };

  const handleAssign = async (userId) => {
    try { await coachService.assignClient({ userId }); notify('Client assigned!'); setShowAssign(false); setSearchResults([]); setSearchQ(''); load(); }
    catch (e) { notify(e.response?.data?.message || 'Failed to assign client', true); }
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    try {
      await coachService.createPlan({ ...planForm, userId: selectedClient?.userId._id });
      notify('Plan created and assigned!'); setShowPlanForm(false);
      setPlanForm({ userId: '', title: '', description: '', exercises: [{ name: '', sets: '', reps: '' }], schedule: { daysPerWeek: 3 } });
    } catch (e) { notify('Failed to create plan', true); }
  };

  const metricsChart = clientMetrics.slice().reverse().map(m => ({
    date: new Date(m.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    heartRate: m.heartRate,
    performance: m.performanceScore,
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coach Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage clients and assign training plans</p>
        </div>
        <button onClick={() => setShowAssign(!showAssign)} className="btn-primary">
          {showAssign ? '✕ Cancel' : '+ Add Client'}
        </button>
      </div>

      {success && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Search & Add Client */}
      {showAssign && (
        <div className="card">
          <h3 className="font-semibold mb-4">Search Users to Assign</h3>
          <div className="flex gap-2 mb-4">
            <input className="input" placeholder="Search by name or email..." value={searchQ} onChange={e => setSearchQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
            <button onClick={handleSearch} disabled={searching} className="btn-primary px-6">{searching ? '...' : 'Search'}</button>
          </div>
          {searchResults.length > 0 && (
            <div className="space-y-2">
              {searchResults.map(u => (
                <div key={u._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{u.name}</p>
                    <p className="text-sm text-gray-500">{u.email}</p>
                  </div>
                  <button onClick={() => handleAssign(u._id)} className="btn-primary text-sm py-1.5 px-4">Assign</button>
                </div>
              ))}
            </div>
          )}
          {searchResults.length === 0 && searchQ && !searching && (
            <p className="text-sm text-gray-400">No users found. Try a different search term.</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client List */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">My Clients ({clients.length})</h2>
          {loading ? <div className="text-gray-400 text-sm">Loading...</div>
            : clients.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <span className="text-4xl block mb-2">👤</span>
                <p className="text-sm">No clients yet</p>
                <p className="text-xs">Use "Add Client" to assign users</p>
              </div>
            ) : (
              <div className="space-y-2">
                {clients.map(a => (
                  <button key={a._id} onClick={() => selectClient(a)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${selectedClient?._id === a._id ? 'bg-primary-50 border-2 border-primary-300' : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary-200 rounded-full flex items-center justify-center font-bold text-primary-700 text-sm">
                        {a.userId?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">{a.userId?.name}</p>
                        <p className="text-xs text-gray-500 truncate">{a.userId?.email}</p>
                      </div>
                    </div>
                    {a.planId && <p className="text-xs text-primary-600 mt-1 ml-12">📋 {a.planId?.title}</p>}
                  </button>
                ))}
              </div>
            )}
        </div>

        {/* Client Detail */}
        <div className="lg:col-span-2 space-y-4">
          {!selectedClient ? (
            <div className="card text-center py-16 text-gray-400">
              <span className="text-5xl block mb-3">👈</span>
              <p className="text-lg font-medium">Select a client</p>
              <p className="text-sm">Click a client on the left to view their data</p>
            </div>
          ) : (
            <>
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold">{selectedClient.userId?.name}</h2>
                    <p className="text-sm text-gray-500">{selectedClient.userId?.email}</p>
                  </div>
                  <button onClick={() => setShowPlanForm(!showPlanForm)} className="btn-primary text-sm">
                    {showPlanForm ? '✕ Cancel' : '📋 Assign Plan'}
                  </button>
                </div>

                {showPlanForm && (
                  <form onSubmit={handleCreatePlan} className="space-y-4 border-t pt-4">
                    <div>
                      <label className="label">Plan Title *</label>
                      <input className="input" placeholder="Custom Strength Plan" value={planForm.title} onChange={e => setPlanForm({ ...planForm, title: e.target.value })} required />
                    </div>
                    <div>
                      <label className="label">Description</label>
                      <textarea className="input" rows="2" value={planForm.description} onChange={e => setPlanForm({ ...planForm, description: e.target.value })} />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="label mb-0">Exercises</label>
                        <button type="button" onClick={() => setPlanForm({ ...planForm, exercises: [...planForm.exercises, { name: '', sets: '', reps: '' }] })} className="text-primary-600 text-xs hover:underline">+ Add</button>
                      </div>
                      {planForm.exercises.map((ex, i) => (
                        <div key={i} className="grid grid-cols-4 gap-2 mb-2">
                          <input className="input col-span-2" placeholder="Exercise" value={ex.name} onChange={e => { const exs = [...planForm.exercises]; exs[i].name = e.target.value; setPlanForm({ ...planForm, exercises: exs }); }} />
                          <input className="input" type="number" placeholder="Sets" value={ex.sets} onChange={e => { const exs = [...planForm.exercises]; exs[i].sets = e.target.value; setPlanForm({ ...planForm, exercises: exs }); }} />
                          <input className="input" type="number" placeholder="Reps" value={ex.reps} onChange={e => { const exs = [...planForm.exercises]; exs[i].reps = e.target.value; setPlanForm({ ...planForm, exercises: exs }); }} />
                        </div>
                      ))}
                    </div>
                    <button type="submit" className="btn-primary">Create & Assign Plan</button>
                  </form>
                )}

                {/* Stats summary */}
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-700">{clientWorkouts.length}</p>
                    <p className="text-xs text-blue-600">Total Workouts</p>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <p className="text-2xl font-bold text-orange-700">{clientWorkouts.reduce((s, w) => s + (w.calories || 0), 0).toLocaleString()}</p>
                    <p className="text-xs text-orange-600">Total Calories</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-700">{clientMetrics.length > 0 ? Math.round(clientMetrics.reduce((s, m) => s + (m.performanceScore || 0), 0) / clientMetrics.length) : 0}</p>
                    <p className="text-xs text-purple-600">Avg Performance</p>
                  </div>
                </div>
              </div>

              {/* Performance chart */}
              {metricsChart.length > 0 && (
                <div className="card">
                  <h3 className="font-semibold mb-4">Performance Trend</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={metricsChart}>
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="performance" stroke="#6366f1" strokeWidth={2} dot={false} name="Score" />
                      <Line type="monotone" dataKey="heartRate" stroke="#ef4444" strokeWidth={2} dot={false} name="Heart Rate" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Recent workouts */}
              <div className="card">
                <h3 className="font-semibold mb-4">Recent Workouts</h3>
                {clientWorkouts.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">No workouts logged yet</p>
                ) : (
                  <div className="space-y-2">
                    {clientWorkouts.slice(0, 8).map(w => (
                      <div key={w._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg text-sm">
                        <span className="text-lg">🏃</span>
                        <div className="flex-1">
                          <p className="font-medium capitalize">{w.type}</p>
                          <p className="text-xs text-gray-500">{new Date(w.date).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right text-xs text-gray-600">
                          <p>{w.duration} min</p>
                          <p>{w.calories || 0} kcal</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
