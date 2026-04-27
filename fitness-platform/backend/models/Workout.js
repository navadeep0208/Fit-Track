const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true }, // e.g. 'running', 'weight training', 'cycling'
  duration: { type: Number, required: true }, // minutes
  calories: { type: Number, default: 0 },
  distance: { type: Number, default: 0 }, // km
  notes: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  source: { type: String, enum: ['manual', 'device'], default: 'manual' },
  metrics: {
    avgHeartRate: { type: Number },
    maxHeartRate: { type: Number },
    steps: { type: Number },
    cadence: { type: Number },
    volume: { type: Number },
  },
}, { timestamps: true });

module.exports = mongoose.model('Workout', workoutSchema);
