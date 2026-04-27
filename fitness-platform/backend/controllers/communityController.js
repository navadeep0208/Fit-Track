const Group = require('../models/Group');
const Challenge = require('../models/Challenge');

// --- GROUPS ---
exports.createGroup = async (req, res) => {
  try {
    const group = await Group.create({ ...req.body, createdBy: req.user._id, members: [req.user._id] });
    res.status(201).json(group);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ isPublic: true }).populate('createdBy', 'name').populate('members', 'name');
    res.json(groups);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id }).populate('createdBy', 'name').populate('members', 'name');
    res.json(groups);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.joinGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.members.includes(req.user._id))
      return res.status(400).json({ message: 'Already a member' });
    group.members.push(req.user._id);
    await group.save();
    res.json({ message: 'Joined group', group });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    group.members = group.members.filter(m => !m.equals(req.user._id));
    await group.save();
    res.json({ message: 'Left group' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// --- CHALLENGES ---
exports.createChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(challenge);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.find()
      .populate('createdBy', 'name')
      .populate('participants.userId', 'name')
      .populate('leaderboard.userId', 'name');
    res.json(challenges);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.joinChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });

    const alreadyIn = challenge.participants.some(p => p.userId.equals(req.user._id));
    if (alreadyIn) return res.status(400).json({ message: 'Already participating' });

    challenge.participants.push({ userId: req.user._id, progress: 0 });
    challenge.leaderboard.push({ userId: req.user._id, points: 0 });
    await challenge.save();
    res.json({ message: 'Joined challenge', challenge });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.updateProgress = async (req, res) => {
  try {
    const { progress } = req.body;
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) return res.status(404).json({ message: 'Challenge not found' });

    const participant = challenge.participants.find(p => p.userId.equals(req.user._id));
    if (!participant) return res.status(400).json({ message: 'Not participating in this challenge' });

    participant.progress = progress;

    // Update leaderboard
    const entry = challenge.leaderboard.find(e => e.userId.equals(req.user._id));
    if (entry) entry.points = Math.round((progress / challenge.goal) * 100);

    // Re-rank leaderboard
    challenge.leaderboard.sort((a, b) => b.points - a.points);
    challenge.leaderboard.forEach((e, i) => e.rank = i + 1);

    await challenge.save();
    res.json({ message: 'Progress updated', challenge });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
