const express = require('express');
const router = express.Router();
const { generatePlan, getPlans, createPlan, updatePlan, deletePlan } = require('../controllers/planController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/generate', generatePlan);
router.get('/', getPlans);
router.post('/', createPlan);
router.put('/:id', updatePlan);
router.delete('/:id', deletePlan);

module.exports = router;
