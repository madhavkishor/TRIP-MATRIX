const Settings = require('../models/Settings');

// Get user settings
exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ user: req.userId });
    
    if (!settings) {
      // Create default settings if not exists
      settings = new Settings({ 
        user: req.userId,
        notifications: {
          email: true,
          push: true,
          tripUpdates: true,
          priceAlerts: false,
          newsletter: true,
          securityAlerts: true
        },
        privacy: {
          profilePublic: true,
          showLocation: false,
          shareTrips: true,
          showOnlineStatus: true,
          allowTagging: false
        },
        display: {
          theme: 'light',
          language: 'en',
          currency: 'USD',
          timezone: 'UTC',
          fontSize: 'medium',
          compactMode: false
        },
        account: {
          twoFactor: false,
          sessionTimeout: 30,
          dataSharing: true
        }
      });
      await settings.save();
    }

    res.json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update settings
exports.updateSettings = async (req, res) => {
  try {
    const updates = {};
    
    // Only allow specific sections to be updated
    const allowedSections = ['notifications', 'privacy', 'display', 'account'];
    
    allowedSections.forEach(section => {
      if (req.body[section]) {
        updates[section] = req.body[section];
      }
    });

    const settings = await Settings.findOneAndUpdate(
      { user: req.userId },
      { 
        ...updates,
        updatedAt: new Date()
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Reset settings to default
exports.resetSettings = async (req, res) => {
  try {
    const defaultSettings = {
      user: req.userId,
      notifications: {
        email: true,
        push: true,
        tripUpdates: true,
        priceAlerts: false,
        newsletter: true,
        securityAlerts: true
      },
      privacy: {
        profilePublic: true,
        showLocation: false,
        shareTrips: true,
        showOnlineStatus: true,
        allowTagging: false
      },
      display: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        timezone: 'UTC',
        fontSize: 'medium',
        compactMode: false
      },
      account: {
        twoFactor: false,
        sessionTimeout: 30,
        dataSharing: true
      },
      updatedAt: new Date()
    };

    const settings = await Settings.findOneAndUpdate(
      { user: req.userId },
      defaultSettings,
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      settings,
      message: 'Settings reset to default'
    });
  } catch (error) {
    console.error('Reset settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get specific setting section
exports.getSettingsSection = async (req, res) => {
  try {
    const { section } = req.params;
    const allowedSections = ['notifications', 'privacy', 'display', 'account'];
    
    if (!allowedSections.includes(section)) {
      return res.status(400).json({ error: 'Invalid settings section' });
    }

    const settings = await Settings.findOne({ user: req.userId });
    
    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    res.json({
      success: true,
      section: settings[section]
    });
  } catch (error) {
    console.error('Get settings section error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update specific setting section
exports.updateSettingsSection = async (req, res) => {
  try {
    const { section } = req.params;
    const allowedSections = ['notifications', 'privacy', 'display', 'account'];
    
    if (!allowedSections.includes(section)) {
      return res.status(400).json({ error: 'Invalid settings section' });
    }

    const updateData = {};
    updateData[section] = req.body;

    const settings = await Settings.findOneAndUpdate(
      { user: req.userId },
      { 
        ...updateData,
        updatedAt: new Date()
      },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      section: settings[section]
    });
  } catch (error) {
    console.error('Update settings section error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};