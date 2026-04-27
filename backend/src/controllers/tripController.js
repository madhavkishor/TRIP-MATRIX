const Trip = require('../models/Trip');
const Activity = require('../models/Activity');

// Create trip
exports.createTrip = async (req, res) => {
  try {
    console.log('Creating trip for user:', req.userId);
    console.log('Trip data received:', req.body);

    // Validate required fields
    if (!req.body.title || !req.body.destination) {
      return res.status(400).json({ 
        error: 'Title and destination are required' 
      });
    }

    const tripData = {
      title: req.body.title,
      destination: req.body.destination,
      description: req.body.description || '',
      startDate: req.body.startDate || null,
      endDate: req.body.endDate || null,
      budget: parseFloat(req.body.budget) || 0,
      days: parseInt(req.body.days) || 0,
      category: req.body.category || 'other',
      privacy: req.body.privacy || 'private',
      image: req.body.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=500',
      status: req.body.status || 'upcoming',
      progress: req.body.progress || 0,
      aiGenerated: req.body.aiGenerated || false,
      itinerary: req.body.itinerary || null,
      owner: req.userId,
      members: [{
        user: req.userId,
        role: 'owner',
        status: 'accepted'
      }]
    };

    const trip = new Trip(tripData);
    await trip.save();

    console.log('Trip created successfully with ID:', trip._id);

    // Create activity
    const activity = new Activity({
      user: req.userId,
      action: 'Trip Created',
      title: `Created trip: ${trip.title}`,
      description: `New trip to ${trip.destination}`,
      icon: 'trip',
      color: 'success',
      tripId: trip._id,
      metadata: {
        destination: trip.destination,
        budget: trip.budget,
        days: trip.days
      }
    });
    await activity.save();

    res.status(201).json({
      success: true,
      trip
    });
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// Get all trips
exports.getAllTrips = async (req, res) => {
  try {
    const trips = await Trip.find({
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId, 'members.status': 'accepted' }
      ]
    })
    .sort({ createdAt: -1 })
    .populate('owner', 'fullName email')
    .populate('members.user', 'fullName email');

    res.json({
      success: true,
      trips
    });
  } catch (error) {
    console.error('Get trips error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get trip by ID
exports.getTripById = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId, 'members.status': 'accepted' }
      ]
    })
    .populate('owner', 'fullName email')
    .populate('members.user', 'fullName email');

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    console.error('Get trip error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update trip
exports.updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      {
        _id: req.params.id,
        $or: [
          { owner: req.userId },
          { 'members.user': req.userId, 'members.role': 'editor' }
        ]
      },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or permission denied' });
    }

    // Create activity
    const activity = new Activity({
      user: req.userId,
      action: 'Trip Updated',
      title: `Updated trip: ${trip.title}`,
      icon: 'trip',
      color: 'info',
      tripId: trip._id
    });
    await activity.save();

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    console.error('Update trip error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete trip
exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId
    });

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or permission denied' });
    }

    // Create activity
    const activity = new Activity({
      user: req.userId,
      action: 'Trip Deleted',
      title: `Deleted trip: ${trip.title}`,
      icon: 'trip',
      color: 'error'
    });
    await activity.save();

    res.json({
      success: true,
      message: 'Trip deleted successfully'
    });
  } catch (error) {
    console.error('Delete trip error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Add expense
exports.addExpense = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId, 'members.status': 'accepted' }
      ]
    });

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const expense = {
      description: req.body.description,
      amount: parseFloat(req.body.amount),
      category: req.body.category,
      date: req.body.date || new Date(),
      paidBy: req.userId
    };

    trip.expenses.push(expense);
    await trip.save();

    // Update trip budget progress
    const totalSpent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
    trip.progress = Math.min(Math.round((totalSpent / trip.budget) * 100), 100);
    await trip.save();

    // Create activity
    const activity = new Activity({
      user: req.userId,
      action: 'Expense Added',
      title: `Added expense: $${expense.amount} for ${expense.description}`,
      icon: 'expense',
      color: 'warning',
      tripId: trip._id,
      amount: expense.amount
    });
    await activity.save();

    res.json({
      success: true,
      expense: trip.expenses[trip.expenses.length - 1]
    });
  } catch (error) {
    console.error('Add expense error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId, 'members.status': 'accepted' }
      ]
    });

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const expenseIndex = trip.expenses.findIndex(e => e._id.toString() === req.params.expenseId);
    if (expenseIndex === -1) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const deletedExpense = trip.expenses[expenseIndex];
    trip.expenses.splice(expenseIndex, 1);
    await trip.save();

    // Update trip budget progress
    const totalSpent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
    trip.progress = trip.budget ? Math.min(Math.round((totalSpent / trip.budget) * 100), 100) : 0;
    await trip.save();

    // Create activity
    const activity = new Activity({
      user: req.userId,
      action: 'Expense Deleted',
      title: `Deleted expense: $${deletedExpense.amount} for ${deletedExpense.description}`,
      icon: 'expense',
      color: 'error',
      tripId: trip._id
    });
    await activity.save();

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Invite member
exports.inviteMember = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      owner: req.userId
    });

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or you are not the owner' });
    }

    // Check if user already a member
    const existingMember = trip.members.find(m => 
      m.user && m.user.toString() === req.body.userId
    );

    if (existingMember) {
      return res.status(400).json({ error: 'User is already a member' });
    }

    const newMember = {
      user: req.body.userId,
      role: req.body.role || 'viewer',
      status: 'pending'
    };

    trip.members.push(newMember);
    await trip.save();

    // Create activity
    const activity = new Activity({
      user: req.userId,
      action: 'Member Invited',
      title: `Invited member to trip: ${trip.title}`,
      icon: 'invite',
      color: 'info',
      tripId: trip._id
    });
    await activity.save();

    res.json({
      success: true,
      member: newMember
    });
  } catch (error) {
    console.error('Invite member error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Remove member
exports.removeMember = async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      owner: req.userId
    });

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or you are not the owner' });
    }

    if (req.params.userId === req.userId) {
      return res.status(400).json({ error: 'Cannot remove yourself' });
    }

    trip.members = trip.members.filter(m => m.user.toString() !== req.params.userId);
    await trip.save();

    res.json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get trip stats
exports.getTripStats = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const totalSpent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
    const stats = {
      totalExpenses: trip.expenses.length,
      totalSpent: totalSpent,
      remainingBudget: trip.budget - totalSpent,
      budgetProgress: trip.budget ? Math.min(Math.round((totalSpent / trip.budget) * 100), 100) : 0,
      members: trip.members.length,
      activities: trip.itinerary?.dailyItineraries?.reduce((sum, day) => sum + (day.activities?.length || 0), 0) || 0
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get trip stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};