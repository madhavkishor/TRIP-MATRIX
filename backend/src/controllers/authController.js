const User = require('../models/User');
const Settings = require('../models/Settings');
const Analytics = require('../models/Analytics');
const Activity = require('../models/Activity');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// Generate Refresh Token
const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET + 'refresh', {
    expiresIn: '30d'
  });
};

// Register user
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, fullName } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create user
    const user = new User({
      email,
      password,
      fullName
    });

    await user.save();

    // Create default settings for user
    const settings = new Settings({
      user: user._id
    });
    await settings.save();

    // Create initial analytics
    const analytics = new Analytics({
      user: user._id
    });
    await analytics.save();

    // Create welcome activity
    const activity = new Activity({
      user: user._id,
      action: 'Welcome',
      title: 'Welcome to TripMatrix!',
      icon: 'welcome',
      color: 'primary'
    });
    await activity.save();

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    res.status(201).json({
      success: true,
      user: user.toJSON(),
      token,
      refreshToken
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save();

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Create login activity
    const activity = new Activity({
      user: user._id,
      action: 'Login',
      title: 'Logged in successfully',
      icon: 'login',
      color: 'success'
    });
    await activity.save();

    res.json({
      success: true,
      user: user.toJSON(),
      token,
      refreshToken
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user's settings
    const settings = await Settings.findOne({ user: user._id });

    res.json({
      success: true,
      user: user.toJSON(),
      settings
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const updates = {};
    const allowedFields = ['fullName', 'phone', 'location', 'bio', 'travelStyle', 'avatar'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.userId,
      updates,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create activity for profile update
    const activity = new Activity({
      user: req.userId,
      action: 'Profile Update',
      title: 'Profile information updated',
      icon: 'profile',
      color: 'info'
    });
    await activity.save();

    res.json({
      success: true,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const Trip = require('../models/Trip');
    
    // Get user's trips
    const trips = await Trip.find({
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId, 'members.status': 'accepted' }
      ]
    });

    // Calculate statistics
    const totalTrips = trips.length;
    const totalSpent = trips.reduce((sum, trip) => sum + (trip.budget || 0), 0);
    
    const now = new Date();
    const upcomingTrips = trips.filter(trip => trip.startDate && new Date(trip.startDate) > now).length;
    
    // Get unique countries
    const countries = new Set();
    trips.forEach(trip => {
      if (trip.destination) {
        const country = trip.destination.split(',').pop().trim();
        countries.add(country);
      }
    });

    // Get recent activities
    const activities = await Activity.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalTrips,
        upcomingTrips,
        totalSpent,
        tripMates: trips.reduce((sum, trip) => sum + (trip.members?.length || 1), 0),
        countries: countries.size
      },
      recentActivities: activities,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Logout
exports.logout = async (req, res) => {
  try {
    // Create logout activity
    const activity = new Activity({
      user: req.userId,
      action: 'Logout',
      title: 'Logged out successfully',
      icon: 'logout',
      color: 'warning'
    });
    await activity.save();

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.userId).select('+password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Create activity
    const activity = new Activity({
      user: req.userId,
      action: 'Password Change',
      title: 'Password changed successfully',
      icon: 'security',
      color: 'success'
    });
    await activity.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Forgot password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal that user doesn't exist
      return res.json({
        success: true,
        message: 'If an account exists, a reset email has been sent'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // In production, send email with reset URL
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    console.log('Password reset URL:', resetUrl);

    res.json({
      success: true,
      message: 'Password reset email sent'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Hash token
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    // Update password and clear reset token
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // Create activity
    const activity = new Activity({
      user: user._id,
      action: 'Password Reset',
      title: 'Password reset successfully',
      icon: 'security',
      color: 'success'
    });
    await activity.save();

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Verify email
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    const activity = new Activity({
      user: user._id,
      action: 'Email Verified',
      title: 'Email verified successfully',
      icon: 'email',
      color: 'success'
    });
    await activity.save();

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Refresh token
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET + 'refresh');
    
    // Generate new tokens
    const newToken = jwt.sign({ userId: decoded.userId }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });
    
    const newRefreshToken = jwt.sign({ userId: decoded.userId }, process.env.JWT_SECRET + 'refresh', {
      expiresIn: '30d'
    });

    res.json({
      success: true,
      token: newToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ error: 'Invalid refresh token' });
  }
};

// Export all functions
module.exports = {
  register: exports.register,
  login: exports.login,
  getProfile: exports.getProfile,
  updateProfile: exports.updateProfile,
  getDashboardStats: exports.getDashboardStats,
  logout: exports.logout,
  changePassword: exports.changePassword,
  forgotPassword: exports.forgotPassword,
  resetPassword: exports.resetPassword,
  verifyEmail: exports.verifyEmail,
  refreshToken: exports.refreshToken
};