const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  age: { type: Number },
  weight: { type: Number },
  height: { type: Number },
  fitnessLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  fitnessGoals: [{ type: String }],
  preferences: {
    workoutTypes: [{ type: String }],
    preferredDuration: { type: Number, default: 30 },
  },
  deviceConnections: [{
    deviceName: { type: String },
    deviceType: { type: String },
    connected: { type: Boolean, default: false },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);
