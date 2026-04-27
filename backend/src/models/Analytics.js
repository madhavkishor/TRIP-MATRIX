const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  totalTrips: { type: Number, default: 0 },
  totalDays: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  avgBudget: { type: Number, default: 0 },
  countries: { type: Number, default: 0 },
  cities: { type: Number, default: 0 },
  upcomingTrips: { type: Number, default: 0 },
  completedTrips: { type: Number, default: 0 },
  monthlyData: [{
    month: String,
    trips: Number,
    expenses: Number,
    days: Number
  }],
  categoryData: [{
    name: String,
    value: Number,
    percentage: Number
  }],
  destinationData: [{
    name: String,
    trips: Number,
    spent: Number,
    days: Number,
    avgPerTrip: Number
  }],
  expenseBreakdown: [{
    category: String,
    amount: Number,
    percentage: Number
  }],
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
analyticsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Analytics', analyticsSchema);