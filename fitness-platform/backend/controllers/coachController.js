const User = require('../models/User');
const Assignment = require('../models/Assignment');
const Plan = require('../models/Plan');
const Workout = require('../models/Workout');
const Metrics = require('../models/Metrics');

// GET /api/coach/clients  - get all assigned clients
exports.getClients = async (req, res) => {
  try {
    const assignments = await Assignment.find({ coachId: req.user._id, status: 'active' })
      .populate('userId', 'name email createdAt')
      .populate('planId', 'title');
    res.json(assignments);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// POST /api/coach/assign  - assign client to coach
exports.assignClient = async (req, res) => {
  try {
    const { userId, planId, notes } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const existing = await Assignment.findOne({ coachId: req.user._id, userId, status: 'active' });
    if (existing) return res.status(400).json({ message: 'Client already assigned' });

    const assignment = await Assignment.create({ coachId: req.user._id, userId, planId, notes });
    res.status(201).json(assignment);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// POST /api/coach/plans  - create plan for client
exports.createClientPlan = async (req, res) => {
  try {
    const plan = await Plan.create({ ...req.body, coachId: req.user._id });
    res.status(201).json(plan);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// GET /api/coach/clients/:userId/workouts
exports.getClientWorkouts = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ coachId: req.user._id, userId: req.params.userId });
    if (!assignment) return res.status(403).json({ message: 'Not authorized to view this client' });

    const workouts = await Workout.find({ userId: req.params.userId }).sort({ date: -1 }).limit(20);
    res.json(workouts);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// GET /api/coach/clients/:userId/metrics
exports.getClientMetrics = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ coachId: req.user._id, userId: req.params.userId });
    if (!assignment) return res.status(403).json({ message: 'Not authorized to view this client' });

    const metrics = await Metrics.find({ userId: req.params.userId }).sort({ date: -1 }).limit(30);
    res.json(metrics);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// GET /api/coach/users  - search users to assign
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const users = await User.find({
      role: 'user',
      $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }],
    }).select('name email createdAt').limit(10);
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
};
