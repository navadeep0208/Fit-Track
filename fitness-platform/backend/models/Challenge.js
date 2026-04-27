const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  challengeName: { type: String, required: true },
  description: { type: String },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['steps', 'calories', 'duration', 'distance'], default: 'steps' },
  goal: { type: Number, required: true },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  participants: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    progress: { type: Number, default: 0 },
    joinedAt: { type: Date, default: Date.now },
  }],
  leaderboard: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    points: { type: Number, default: 0 },
    rank: { type: Number },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Challenge', challengeSchema);
