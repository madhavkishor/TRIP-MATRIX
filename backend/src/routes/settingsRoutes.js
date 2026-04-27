const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const settingsController = require('../controllers/settingsController');

// Get all settings
router.get('/', auth, settingsController.getSettings);

// Update all settings
router.put('/', auth, settingsController.updateSettings);

// Reset settings to default
router.post('/reset', auth, settingsController.resetSettings);

// Get specific settings section
router.get('/:section', auth, settingsController.getSettingsSection);

// Update specific settings section
router.put('/:section', auth, settingsController.updateSettingsSection);

module.exports = router;