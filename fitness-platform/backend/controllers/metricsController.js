const Metrics = require('../models/Metrics');
const Workout = require('../models/Workout');

// GET /api/metrics
exports.getMetrics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const metrics = await Metrics.find({ userId: req.user._id, date: { $gte: since } }).sort({ date: -1 });
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/metrics/summary
exports.getMetricsSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const metrics = await Metrics.find({ userId, date: { $gte: monthAgo } });

    if (!metrics.length) return res.json({ message: 'No metrics yet', data: {} });

    const avgHeartRate = Math.round(metrics.reduce((s, m) => s + (m.heartRate || 0), 0) / metrics.filter(m => m.heartRate).length) || 0;
    const avgCadence = Math.round(metrics.reduce((s, m) => s + (m.cadence || 0), 0) / metrics.filter(m => m.cadence).length) || 0;
    const totalCalories = metrics.reduce((s, m) => s + (m.calories || 0), 0);
    const totalSteps = metrics.reduce((s, m) => s + (m.steps || 0), 0);
    const avgPerformance = Math.round(metrics.reduce((s, m) => s + (m.performanceScore || 0), 0) / metrics.length);

    // Heart rate zone distribution
    const heartRates = metrics.filter(m => m.heartRate).map(m => m.heartRate);
    const zones = { zone1: 0, zone2: 0, zone3: 0, zone4: 0, zone5: 0 };
    heartRates.forEach(hr => {
      const pct = hr / 200 * 100;
      if (pct < 60) zones.zone1++;
      else if (pct < 70) zones.zone2++;
      else if (pct < 80) zones.zone3++;
      else if (pct < 90) zones.zone4++;
      else zones.zone5++;
    });

    res.json({ avgHeartRate, avgCadence, totalCalories, totalSteps, avgPerformance, heartRateZones: zones });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
