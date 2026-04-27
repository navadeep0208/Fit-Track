import { useEffect, useState } from 'react';
import { communityService } from '../services';
import { useAuth } from '../context/AuthContext';

export default function Community() {
  const { user } = useAuth();
  const [tab, setTab] = useState('groups');
  const [groups, setGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showChallengeForm, setShowChallengeForm] = useState(false);
  const [groupForm, setGroupForm] = useState({ groupName: '', description: '', isPublic: true });
  const [challengeForm, setChallengeForm] = useState({ challengeName: '', description: '', type: 'steps', goal: '', endDate: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [gRes, mgRes, cRes] = await Promise.all([communityService.getGroups(), communityService.getMyGroups(), communityService.getChallenges()]);
      setGroups(gRes.data); setMyGroups(mgRes.data); setChallenges(cRes.data);
    } catch (e) { setError('Failed to load community data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const notify = (msg, isErr = false) => { isErr ? setError(msg) : setSuccess(msg); setTimeout(() => { setSuccess(''); setError(''); }, 3000); };

  const handleJoinGroup = async (id) => {
    try { await communityService.joinGroup(id); notify('Joined group!'); load(); } catch (e) { notify(e.response?.data?.message || 'Failed', true); }
  };
  const handleLeaveGroup = async (id) => {
    try { await communityService.leaveGroup(id); notify('Left group'); load(); } catch (e) { notify('Failed to leave', true); }
  };
  const handleJoinChallenge = async (id) => {
    try { await communityService.joinChallenge(id); notify('Joined challenge!'); load(); } catch (e) { notify(e.response?.data?.message || 'Failed', true); }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try { await communityService.createGroup(groupForm); notify('Group created!'); setShowGroupForm(false); setGroupForm({ groupName: '', description: '', isPublic: true }); load(); }
    catch (e) { notify('Failed to create group', true); }
  };

  const handleCreateChallenge = async (e) => {
    e.preventDefault();
    try { await communityService.createChallenge(challengeForm); notify('Challenge created!'); setShowChallengeForm(false); setChallengeForm({ challengeName: '', description: '', type: 'steps', goal: '', endDate: '' }); load(); }
    catch (e) { notify('Failed to create challenge', true); }
  };

  const isMember = (group) => group.members?.some(m => (m._id || m) === user?.id);
  const isParticipating = (challenge) => challenge.participants?.some(p => (p.userId?._id || p.userId) === user?.id);
  const isExpired = (challenge) => new Date(challenge.endDate) < new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Community</h1>
        <p className="text-gray-500 mt-1">Connect with others, join groups, and compete in challenges</p>
      </div>

      {success && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-6">
        {[{ id: 'groups', label: '👥 Groups' }, { id: 'challenges', label: '🏆 Challenges' }, { id: 'leaderboard', label: '📊 Leaderboard' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${tab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" /></div>
      ) : (
        <>
          {/* GROUPS TAB */}
          {tab === 'groups' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">{groups.length} public groups available</p>
                <button onClick={() => setShowGroupForm(!showGroupForm)} className="btn-primary text-sm">
                  {showGroupForm ? '✕ Cancel' : '+ Create Group'}
                </button>
              </div>

              {showGroupForm && (
                <div className="card">
                  <h3 className="font-semibold mb-4">Create New Group</h3>
                  <form onSubmit={handleCreateGroup} className="space-y-4">
                    <div>
                      <label className="label">Group Name *</label>
                      <input className="input" placeholder="Morning Runners" value={groupForm.groupName} onChange={e => setGroupForm({ ...groupForm, groupName: e.target.value })} required />
                    </div>
                    <div>
                      <label className="label">Description</label>
                      <textarea className="input" rows="2" placeholder="What is this group about?" value={groupForm.description} onChange={e => setGroupForm({ ...groupForm, description: e.target.value })} />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="isPublic" checked={groupForm.isPublic} onChange={e => setGroupForm({ ...groupForm, isPublic: e.target.checked })} />
                      <label htmlFor="isPublic" className="text-sm text-gray-700">Public group (anyone can join)</label>
                    </div>
                    <button type="submit" className="btn-primary">Create Group</button>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groups.map(group => {
                  const joined = isMember(group);
                  return (
                    <div key={group._id} className="card">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">👥</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900">{group.groupName}</h3>
                          <p className="text-xs text-gray-500">by {group.createdBy?.name}</p>
                        </div>
                      </div>
                      {group.description && <p className="text-sm text-gray-600 mb-3">{group.description}</p>}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">👤 {group.members?.length || 0} members</span>
                        {joined ? (
                          <button onClick={() => handleLeaveGroup(group._id)} className="text-sm text-red-500 hover:underline">Leave</button>
                        ) : (
                          <button onClick={() => handleJoinGroup(group._id)} className="btn-primary text-xs py-1.5 px-3">Join</button>
                        )}
                      </div>
                      {joined && <div className="mt-2"><span className="badge-green">✓ Member</span></div>}
                    </div>
                  );
                })}
              </div>
              {groups.length === 0 && (
                <div className="card text-center py-12 text-gray-400">
                  <span className="text-4xl block mb-2">👥</span>
                  <p>No groups yet. Be the first to create one!</p>
                </div>
              )}
            </div>
          )}

          {/* CHALLENGES TAB */}
          {tab === 'challenges' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">{challenges.length} challenges available</p>
                <button onClick={() => setShowChallengeForm(!showChallengeForm)} className="btn-primary text-sm">
                  {showChallengeForm ? '✕ Cancel' : '+ Create Challenge'}
                </button>
              </div>

              {showChallengeForm && (
                <div className="card">
                  <h3 className="font-semibold mb-4">Create New Challenge</h3>
                  <form onSubmit={handleCreateChallenge} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="label">Challenge Name *</label>
                        <input className="input" placeholder="10K Steps Challenge" value={challengeForm.challengeName} onChange={e => setChallengeForm({ ...challengeForm, challengeName: e.target.value })} required />
                      </div>
                      <div>
                        <label className="label">Type</label>
                        <select className="input" value={challengeForm.type} onChange={e => setChallengeForm({ ...challengeForm, type: e.target.value })}>
                          {['steps', 'calories', 'duration', 'distance'].map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="label">Goal ({challengeForm.type === 'steps' ? 'steps' : challengeForm.type === 'calories' ? 'kcal' : challengeForm.type === 'duration' ? 'minutes' : 'km'}) *</label>
                        <input className="input" type="number" placeholder="10000" value={challengeForm.goal} onChange={e => setChallengeForm({ ...challengeForm, goal: e.target.value })} required />
                      </div>
                      <div>
                        <label className="label">End Date *</label>
                        <input className="input" type="date" value={challengeForm.endDate} onChange={e => setChallengeForm({ ...challengeForm, endDate: e.target.value })} required min={new Date().toISOString().split('T')[0]} />
                      </div>
                    </div>
                    <div>
                      <label className="label">Description</label>
                      <textarea className="input" rows="2" placeholder="Challenge details..." value={challengeForm.description} onChange={e => setChallengeForm({ ...challengeForm, description: e.target.value })} />
                    </div>
                    <button type="submit" className="btn-primary">Create Challenge</button>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {challenges.map(ch => {
                  const participating = isParticipating(ch);
                  const expired = isExpired(ch);
                  const daysLeft = Math.ceil((new Date(ch.endDate) - new Date()) / (1000 * 60 * 60 * 24));
                  const myEntry = ch.participants?.find(p => (p.userId?._id || p.userId) === user?.id);
                  const progress = myEntry ? Math.min((myEntry.progress / ch.goal) * 100, 100) : 0;

                  return (
                    <div key={ch._id} className="card">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">{ch.challengeName}</h3>
                          <p className="text-xs text-gray-500">by {ch.createdBy?.name}</p>
                        </div>
                        {expired ? <span className="badge-red">Ended</span> : <span className="badge-green">{daysLeft}d left</span>}
                      </div>
                      {ch.description && <p className="text-sm text-gray-600 mb-3">{ch.description}</p>}
                      <div className="flex gap-4 text-sm text-gray-600 mb-3">
                        <span>🎯 Goal: {ch.goal?.toLocaleString()} {ch.type}</span>
                        <span>👤 {ch.participants?.length || 0} participants</span>
                      </div>
                      {participating && (
                        <div className="mb-3">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Your progress</span><span>{progress.toFixed(0)}%</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full"><div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${progress}%` }} /></div>
                        </div>
                      )}
                      {!participating && !expired && (
                        <button onClick={() => handleJoinChallenge(ch._id)} className="btn-primary text-sm py-1.5">Join Challenge</button>
                      )}
                      {participating && <span className="badge-green">✓ Participating</span>}
                    </div>
                  );
                })}
              </div>
              {challenges.length === 0 && (
                <div className="card text-center py-12 text-gray-400">
                  <span className="text-4xl block mb-2">🏆</span>
                  <p>No challenges yet. Create the first one!</p>
                </div>
              )}
            </div>
          )}

          {/* LEADERBOARD TAB */}
          {tab === 'leaderboard' && (
            <div className="space-y-4">
              {challenges.filter(c => c.leaderboard?.length > 0).map(ch => (
                <div key={ch._id} className="card">
                  <h3 className="font-semibold text-gray-900 mb-1">🏆 {ch.challengeName}</h3>
                  <p className="text-xs text-gray-500 mb-4">Goal: {ch.goal?.toLocaleString()} {ch.type}</p>
                  <div className="space-y-2">
                    {ch.leaderboard.slice(0, 10).map((entry, i) => {
                      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
                      const isMe = (entry.userId?._id || entry.userId) === user?.id;
                      return (
                        <div key={i} className={`flex items-center gap-3 p-3 rounded-lg ${isMe ? 'bg-primary-50 border border-primary-200' : 'bg-gray-50'}`}>
                          <span className="text-lg w-8 text-center">{medal}</span>
                          <div className="flex-1">
                            <p className="font-medium text-sm text-gray-900">{entry.userId?.name || 'Unknown'} {isMe && '(You)'}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary-600">{entry.points} pts</p>
                            <div className="w-24 h-1.5 bg-gray-200 rounded-full mt-1">
                              <div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min(entry.points, 100)}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {challenges.filter(c => c.leaderboard?.length > 0).length === 0 && (
                <div className="card text-center py-12 text-gray-400">
                  <span className="text-4xl block mb-2">📊</span>
                  <p>No leaderboard data yet</p>
                  <p className="text-sm">Join a challenge to appear on the leaderboard</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
