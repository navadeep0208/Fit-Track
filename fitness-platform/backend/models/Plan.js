const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coachId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, required: true },
  description: { type: String },
  exercises: [{
    name: { type: String },
    sets: { type: Number },
    reps: { type: Number },
    duration: { type: Number },
    restTime: { type: Number },
  }],
  schedule: {
    daysPerWeek: { type: Number, default: 3 },
    days: [{ type: String }],
  },
  recommendations: [{ type: String }],
  isAIGenerated: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
