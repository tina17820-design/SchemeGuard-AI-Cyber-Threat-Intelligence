const express = require('express');
const { analyze, getHistory, getAnalytics, getFeed, toggleBookmark } = require('../controllers/detectionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/analyze', analyze);
router.get('/history', getHistory);
router.get('/analytics', getAnalytics);
router.get('/feed', getFeed);
router.put('/:id/bookmark', toggleBookmark);

module.exports = router;
