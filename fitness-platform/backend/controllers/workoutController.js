const Workout = require('../models/Workout');
const Metrics = require('../models/Metrics');

// POST /api/workouts
exports.logWorkout = async (req, res) => {
  try {
    const { type, duration, calories, distance, notes, date, metrics } = req.body;
    const workout = await Workout.create({
      userId: req.user._id, type, duration, calories, distance, notes, date, metrics,
    });

    // Auto-save metrics from workout
    if (metrics) {
      await Metrics.create({
        userId: req.user._id,
        heartRate: metrics.avgHeartRate,
        cadence: metrics.cadence,
        volume: metrics.volume,
        steps: metrics.steps,
        calories,
        distance,
        performanceScore: calcPerformanceScore(duration, calories, metrics),
        date: date || Date.now(),
      });
    }

    res.status(201).json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/workouts
exports.getWorkouts = async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const workouts = await Workout.find({ userId: req.user._id })
      .sort({ date: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));
    const total = await Workout.countDocuments({ userId: req.user._id });
    res.json({ workouts, total, page: Number(page) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/workouts/stats
exports.getWorkoutStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const [totalWorkouts, weekWorkouts, monthWorkouts] = await Promise.all([
      Workout.countDocuments({ userId }),
      Workout.countDocuments({ userId, date: { $gte: weekAgo } }),
      Workout.countDocuments({ userId, date: { $gte: monthAgo } }),
    ]);

    const totalCalories = await Workout.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$calories' } } },
    ]);

    const totalDuration = await Workout.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$duration' } } },
    ]);

    // Weekly breakdown
    const weeklyData = await Workout.aggregate([
      { $match: { userId, date: { $gte: monthAgo } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        totalDuration: { $sum: '$duration' },
        totalCalories: { $sum: '$calories' },
        count: { $sum: 1 },
      }},
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalWorkouts,
      weekWorkouts,
      monthWorkouts,
      totalCalories: totalCalories[0]?.total || 0,
      totalDuration: totalDuration[0]?.total || 0,
      weeklyData,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/workouts/:id
exports.deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!workout) return res.status(404).json({ message: 'Workout not found' });
    res.json({ message: 'Workout deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/workouts/sync-device  (simulated device sync)
exports.syncDevice = async (req, res) => {
  try {
    const { deviceType, deviceName } = req.body;
    // Simulate device data
    const simulatedData = generateSimulatedDeviceData(deviceType);

    const workout = await Workout.create({
      userId: req.user._id,
      type: simulatedData.type,
      duration: simulatedData.duration,
      calories: simulatedData.calories,
      distance: simulatedData.distance,
      source: 'device',
      metrics: simulatedData.metrics,
      date: new Date(),
    });

    await Metrics.create({
      userId: req.user._id,
      heartRate: simulatedData.metrics.avgHeartRate,
      cadence: simulatedData.metrics.cadence,
      steps: simulatedData.metrics.steps,
      calories: simulatedData.calories,
      distance: simulatedData.distance,
      performanceScore: calcPerformanceScore(simulatedData.duration, simulatedData.calories, simulatedData.metrics),
      source: 'device',
    });

    res.json({ message: `Synced from ${deviceName || deviceType}`, workout });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

function calcPerformanceScore(duration, calories, metrics) {
  let score = 0;
  score += Math.min(duration / 60 * 30, 30);
  score += Math.min(calories / 500 * 40, 40);
  if (metrics?.avgHeartRate) score += Math.min(metrics.avgHeartRate / 180 * 30, 30);
  return Math.round(score);
}

function generateSimulatedDeviceData(deviceType) {
  const types = ['running', 'cycling', 'walking'];
  const type = deviceType === 'smartwatch' ? types[Math.floor(Math.random() * 2)] : 'walking';
  return {
    type,
    duration: Math.floor(Math.random() * 45 + 20),
    calories: Math.floor(Math.random() * 400 + 100),
    distance: parseFloat((Math.random() * 8 + 1).toFixed(1)),
    metrics: {
      avgHeartRate: Math.floor(Math.random() * 40 + 120),
      maxHeartRate: Math.floor(Math.random() * 20 + 160),
      steps: Math.floor(Math.random() * 8000 + 3000),
      cadence: Math.floor(Math.random() * 30 + 70),
      volume: Math.floor(Math.random() * 50 + 20),
    },
  };
}
