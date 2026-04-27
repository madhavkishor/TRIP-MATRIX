const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  time: String,
  title: String,
  description: String,
  type: String,
  location: String,
  estimatedCost: Number,
  duration: String,
  notes: String
});

const daySchema = new mongoose.Schema({
  day: Number,
  theme: String,
  activities: [activitySchema]
});

const expenseSchema = new mongoose.Schema({
  description: String,
  amount: Number,
  currency: { type: String, default: 'USD' },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  paidByName: String,
  category: String,
  date: Date,
  split: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  role: { type: String, enum: ['owner', 'editor', 'viewer'], default: 'viewer' },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  joinedAt: { type: Date, default: Date.now }
});

const tripSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  description: String,
  image: String,
  startDate: Date,
  endDate: Date,
  days: Number,
  budget: Number,
  category: String,
  status: {
    type: String,
    enum: ['planning', 'upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'planning'
  },
  progress: {
    type: Number,
    default: 0
  },
  privacy: {
    type: String,
    enum: ['private', 'friends', 'public'],
    default: 'private'
  },
  aiGenerated: {
    type: Boolean,
    default: false
  },
  itinerary: {
    summary: String,
    dailyItineraries: [daySchema],
    totalEstimatedCost: Number,
    travelTips: [String],
    packingSuggestions: [String]
  },
  members: [memberSchema],
  expenses: [expenseSchema],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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

// Update the updatedAt field on save
tripSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Trip', tripSchema);