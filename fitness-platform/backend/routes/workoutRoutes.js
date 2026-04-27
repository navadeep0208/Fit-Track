const express = require('express');
const router = express.Router();
const { logWorkout, getWorkouts, getWorkoutStats, deleteWorkout, syncDevice } = require('../controllers/workoutController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/stats', getWorkoutStats);
router.get('/', getWorkouts);
router.post('/', logWorkout);
router.delete('/:id', deleteWorkout);
router.post('/sync-device', syncDevice);

module.exports = router;
