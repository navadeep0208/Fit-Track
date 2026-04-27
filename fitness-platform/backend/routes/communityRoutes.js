const express = require('express');
const router = express.Router();
const {
  createGroup, getGroups, getMyGroups, joinGroup, leaveGroup,
  createChallenge, getChallenges, joinChallenge, updateProgress,
} = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// Groups
router.get('/groups', getGroups);
router.get('/groups/mine', getMyGroups);
router.post('/groups', createGroup);
router.post('/groups/:id/join', joinGroup);
router.post('/groups/:id/leave', leaveGroup);

// Challenges
router.get('/challenges', getChallenges);
router.post('/challenges', createChallenge);
router.post('/challenges/:id/join', joinChallenge);
router.put('/challenges/:id/progress', updateProgress);

module.exports = router;
