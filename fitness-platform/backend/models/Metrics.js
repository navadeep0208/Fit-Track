const mongoose = require('mongoose');

const metricsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  heartRate: { type: Number },
  cadence: { type: Number },
  volume: { type: Number },
  steps: { type: Number },
  calories: { type: Number },
  distance: { type: Number },
  performanceScore: { type: Number, default: 0 },
  heartRateZones: {
    zone1: { type: Number, default: 0 }, // 50-60%
    zone2: { type: Number, default: 0 }, // 60-70%
    zone3: { type: Number, default: 0 }, // 70-80%
    zone4: { type: Number, default: 0 }, // 80-90%
    zone5: { type: Number, default: 0 }, // 90-100%
  },
  source: { type: String, enum: ['manual', 'device'], default: 'manual' },
}, { timestamps: true });

module.exports = mongoose.model('Metrics', metricsSchema);
