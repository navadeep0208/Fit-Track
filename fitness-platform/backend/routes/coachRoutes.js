const express = require('express');
const router = express.Router();
const { getClients, assignClient, createClientPlan, getClientWorkouts, getClientMetrics, searchUsers } = require('../controllers/coachController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('coach'));
router.get('/clients', getClients);
router.post('/assign', assignClient);
router.post('/plans', createClientPlan);
router.get('/users', searchUsers);
router.get('/clients/:userId/workouts', getClientWorkouts);
router.get('/clients/:userId/metrics', getClientMetrics);

module.exports = router;
