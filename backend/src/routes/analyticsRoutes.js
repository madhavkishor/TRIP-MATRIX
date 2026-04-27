const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const analyticsController = require('../controllers/analyticsController');

// Get analytics
router.get('/', auth, analyticsController.getAnalytics);

// Update analytics (recalculate)
router.post('/update', auth, analyticsController.updateAnalytics);

module.exports = router;