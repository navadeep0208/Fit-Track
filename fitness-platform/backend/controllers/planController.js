const Plan = require('../models/Plan');
const Workout = require('../models/Workout');
const Profile = require('../models/Profile');

// POST /api/plans/generate  - AI-style rule-based recommendation
exports.generatePlan = async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    const recentWorkouts = await Workout.find({ userId: req.user._id }).sort({ date: -1 }).limit(10);

    const fitnessLevel = profile?.fitnessLevel || 'beginner';
    const goals = profile?.fitnessGoals || [];

    const planData = buildRecommendedPlan(fitnessLevel, goals, recentWorkouts);

    const plan = await Plan.create({
      userId: req.user._id,
      ...planData,
      isAIGenerated: true,
    });

    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/plans
exports.getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ userId: req.user._id, isActive: true })
      .populate('coachId', 'name email');
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/plans  - create custom plan
exports.createPlan = async (req, res) => {
  try {
    const plan = await Plan.create({ userId: req.user._id, ...req.body });
    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/plans/:id
exports.updatePlan = async (req, res) => {
  try {
    const plan = await Plan.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body, { new: true }
    );
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/plans/:id
exports.deletePlan = async (req, res) => {
  try {
    await Plan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Plan deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

function buildRecommendedPlan(level, goals, recentWorkouts) {
  const workoutTypes = recentWorkouts.map(w => w.type);
  const mostCommon = workoutTypes.sort((a, b) =>
    workoutTypes.filter(v => v === b).length - workoutTypes.filter(v => v === a).length)[0] || 'general';

  const plans = {
    beginner: {
      title: 'Beginner Starter Plan',
      description: 'A gentle introduction to regular exercise with a focus on building consistency.',
      exercises: [
        { name: 'Brisk Walking', duration: 20, sets: 1, reps: 1, restTime: 0 },
        { name: 'Bodyweight Squats', sets: 3, reps: 10, restTime: 60 },
        { name: 'Push-ups (Knee)', sets: 3, reps: 8, restTime: 60 },
        { name: 'Plank Hold', duration: 20, sets: 3, restTime: 45 },
        { name: 'Stretching', duration: 10, sets: 1, restTime: 0 },
      ],
      schedule: { daysPerWeek: 3, days: ['Monday', 'Wednesday', 'Friday'] },
      recommendations: [
        'Focus on form over speed or weight',
        'Rest at least one day between sessions',
        'Stay hydrated and get 7-8 hours of sleep',
        'Gradually increase intensity each week',
      ],
    },
    intermediate: {
      title: 'Intermediate Fitness Plan',
      description: 'Build on your foundation with more challenging exercises and higher frequency.',
      exercises: [
        { name: 'Jogging / Running', duration: 30, sets: 1, reps: 1, restTime: 0 },
        { name: 'Barbell Squats', sets: 4, reps: 12, restTime: 90 },
        { name: 'Bench Press', sets: 4, reps: 10, restTime: 90 },
        { name: 'Deadlifts', sets: 3, reps: 8, restTime: 120 },
        { name: 'Pull-ups / Lat Pulldown', sets: 3, reps: 10, restTime: 90 },
        { name: 'Core Circuit', duration: 15, sets: 1, restTime: 0 },
      ],
      schedule: { daysPerWeek: 4, days: ['Monday', 'Tuesday', 'Thursday', 'Saturday'] },
      recommendations: [
        'Track your progressive overload weekly',
        'Include a warm-up and cool-down each session',
        'Prioritize protein intake (1.6-2g per kg bodyweight)',
        'Consider adding HIIT one day per week',
      ],
    },
    advanced: {
      title: 'Advanced Performance Plan',
      description: 'High-intensity training for experienced athletes targeting peak performance.',
      exercises: [
        { name: 'HIIT Intervals', duration: 25, sets: 6, reps: 1, restTime: 30 },
        { name: 'Heavy Compound Lifts', sets: 5, reps: 5, restTime: 180 },
        { name: 'Olympic Lifts', sets: 4, reps: 4, restTime: 120 },
        { name: 'Plyometric Training', sets: 4, reps: 8, restTime: 90 },
        { name: 'Mobility & Flexibility', duration: 20, sets: 1, restTime: 0 },
      ],
      schedule: { daysPerWeek: 5, days: ['Monday', 'Tuesday', 'Wednesday', 'Friday', 'Saturday'] },
      recommendations: [
        'Periodize your training with deload weeks',
        'Monitor recovery metrics closely',
        'Consider working with a certified coach',
        'Track heart rate variability (HRV) for recovery',
      ],
    },
  };

  return plans[level] || plans.beginner;
}
