import api from './api';

// Auth
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// User / Profile
export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

// Workouts
export const workoutService = {
  log: (data) => api.post('/workouts', data),
  getAll: (params) => api.get('/workouts', { params }),
  getStats: () => api.get('/workouts/stats'),
  delete: (id) => api.delete(`/workouts/${id}`),
  syncDevice: (data) => api.post('/workouts/sync-device', data),
};

// Metrics
export const metricsService = {
  getAll: (days) => api.get('/metrics', { params: { days } }),
  getSummary: () => api.get('/metrics/summary'),
};

// Plans
export const planService = {
  generate: () => api.post('/plans/generate'),
  getAll: () => api.get('/plans'),
  create: (data) => api.post('/plans', data),
  update: (id, data) => api.put(`/plans/${id}`, data),
  delete: (id) => api.delete(`/plans/${id}`),
};

// Community
export const communityService = {
  getGroups: () => api.get('/community/groups'),
  getMyGroups: () => api.get('/community/groups/mine'),
  createGroup: (data) => api.post('/community/groups', data),
  joinGroup: (id) => api.post(`/community/groups/${id}/join`),
  leaveGroup: (id) => api.post(`/community/groups/${id}/leave`),
  getChallenges: () => api.get('/community/challenges'),
  createChallenge: (data) => api.post('/community/challenges', data),
  joinChallenge: (id) => api.post(`/community/challenges/${id}/join`),
  updateProgress: (id, progress) => api.put(`/community/challenges/${id}/progress`, { progress }),
};

// Coach
export const coachService = {
  getClients: () => api.get('/coach/clients'),
  assignClient: (data) => api.post('/coach/assign', data),
  createPlan: (data) => api.post('/coach/plans', data),
  searchUsers: (q) => api.get('/coach/users', { params: { q } }),
  getClientWorkouts: (userId) => api.get(`/coach/clients/${userId}/workouts`),
  getClientMetrics: (userId) => api.get(`/coach/clients/${userId}/metrics`),
};
