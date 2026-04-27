const Analytics = require('../models/Analytics');
const Trip = require('../models/Trip');

// Get user analytics
exports.getAnalytics = async (req, res) => {
  try {
    let analytics = await Analytics.findOne({ user: req.userId });
    
    if (!analytics) {
      // Calculate analytics from trips
      analytics = await calculateAnalytics(req.userId);
    }

    res.json({
      success: true,
      analytics
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update analytics
exports.updateAnalytics = async (req, res) => {
  try {
    const analytics = await calculateAnalytics(req.userId);
    
    res.json({
      success: true,
      analytics
    });
  } catch (error) {
    console.error('Update analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Calculate analytics from trips
const calculateAnalytics = async (userId) => {
  try {
    // Get all trips for user
    const trips = await Trip.find({ 
      $or: [
        { owner: userId },
        { 'members.user': userId, 'members.status': 'accepted' }
      ]
    });

    const totalTrips = trips.length;
    const totalSpent = trips.reduce((sum, trip) => sum + (parseFloat(trip.budget) || 0), 0);
    const totalDays = trips.reduce((sum, trip) => sum + (parseInt(trip.days) || 0), 0);
    
    // Get unique countries
    const countries = new Set();
    const destinations = [];
    
    trips.forEach(trip => {
      if (trip.destination) {
        const country = trip.destination.split(',').pop().trim() || 'Unknown';
        countries.add(country);
        
        destinations.push({
          name: trip.destination,
          trips: 1,
          spent: parseFloat(trip.budget) || 0,
          days: parseInt(trip.days) || 0
        });
      }
    });

    // Aggregate destination data
    const destMap = new Map();
    destinations.forEach(dest => {
      if (destMap.has(dest.name)) {
        const existing = destMap.get(dest.name);
        existing.trips += 1;
        existing.spent += dest.spent;
        existing.days += dest.days;
      } else {
        destMap.set(dest.name, { ...dest });
      }
    });

    const destinationData = Array.from(destMap.values()).map(d => ({
      ...d,
      avgPerTrip: d.trips ? Math.round(d.spent / d.trips) : 0
    })).sort((a, b) => b.trips - a.trips).slice(0, 5);

    // Category data
    const categoryCount = {};
    trips.forEach(trip => {
      const cat = trip.category || 'other';
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });
    
    const categoryData = Object.entries(categoryCount).map(([name, value]) => ({ 
      name, 
      value,
      percentage: totalTrips ? Math.round((value / totalTrips) * 100) : 0
    }));

    // Monthly data (last 12 months)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = months.map(month => {
      const monthTrips = trips.filter(trip => {
        if (trip.startDate) {
          const tripMonth = new Date(trip.startDate).getMonth();
          return months[tripMonth] === month;
        }
        return false;
      });
      
      return {
        month,
        trips: monthTrips.length,
        expenses: monthTrips.reduce((sum, t) => sum + (parseFloat(t.budget) || 0), 0),
        days: monthTrips.reduce((sum, t) => sum + (parseInt(t.days) || 0), 0)
      };
    });

    const now = new Date();
    const upcomingTrips = trips.filter(t => t.startDate && new Date(t.startDate) > now).length;
    const completedTrips = trips.filter(t => t.startDate && new Date(t.startDate) < now).length;

    // Calculate expense breakdown (simplified)
    const expenseBreakdown = [
      { category: 'Flights', amount: Math.round(totalSpent * 0.35), percentage: 35 },
      { category: 'Hotels', amount: Math.round(totalSpent * 0.32), percentage: 32 },
      { category: 'Food', amount: Math.round(totalSpent * 0.16), percentage: 16 },
      { category: 'Activities', amount: Math.round(totalSpent * 0.12), percentage: 12 },
      { category: 'Transport', amount: Math.round(totalSpent * 0.05), percentage: 5 }
    ];

    const analyticsData = {
      user: userId,
      totalTrips,
      totalDays,
      totalSpent,
      avgBudget: totalTrips ? Math.round(totalSpent / totalTrips) : 0,
      countries: countries.size,
      cities: destinations.length,
      upcomingTrips,
      completedTrips,
      monthlyData,
      categoryData,
      destinationData,
      expenseBreakdown,
      updatedAt: new Date()
    };

    // Save to database
    const analytics = await Analytics.findOneAndUpdate(
      { user: userId },
      analyticsData,
      { upsert: true, new: true }
    );

    return analytics;
  } catch (error) {
    console.error('Calculate analytics error:', error);
    throw error;
  }
};