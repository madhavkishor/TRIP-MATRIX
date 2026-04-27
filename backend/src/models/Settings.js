const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  notifications: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    tripUpdates: { type: Boolean, default: true },
    priceAlerts: { type: Boolean, default: false },
    newsletter: { type: Boolean, default: true },
    securityAlerts: { type: Boolean, default: true }
  },
  privacy: {
    profilePublic: { type: Boolean, default: true },
    showLocation: { type: Boolean, default: false },
    shareTrips: { type: Boolean, default: true },
    showOnlineStatus: { type: Boolean, default: true },
    allowTagging: { type: Boolean, default: false }
  },
  display: {
    theme: { type: String, default: 'light' },
    language: { type: String, default: 'en' },
    currency: { type: String, default: 'USD' },
    timezone: { type: String, default: 'UTC' },
    fontSize: { type: String, default: 'medium' },
    compactMode: { type: Boolean, default: false }
  },
  account: {
    twoFactor: { type: Boolean, default: false },
    sessionTimeout: { type: Number, default: 30 },
    dataSharing: { type: Boolean, default: true }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt on save
settingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Settings', settingsSchema);