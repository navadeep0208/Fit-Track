const express = require('express');
const router = express.Router();
const { getMetrics, getMetricsSummary } = require('../controllers/metricsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getMetrics);
router.get('/summary', getMetricsSummary);

module.exports = router;
