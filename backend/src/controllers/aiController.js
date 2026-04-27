const openaiService = require('../services/openaiService');
const Trip = require('../models/Trip');
const { validationResult } = require('express-validator');

// Generate itinerary
exports.generateItinerary = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      destination,
      days = 5,
      budget = 'moderate',
      interests = [],
      travelers = 2,
      startDate,
      preferences = {}
    } = req.body;

    // Generate itinerary
    const itinerary = await openaiService.generateItinerary({
      destination,
      days,
      budget,
      interests,
      travelers,
      startDate,
      preferences
    });

    res.json({
      success: true,
      itinerary,
      metadata: {
        destination,
        days,
        budget,
        interests,
        travelers,
        generatedAt: new Date().toISOString(),
        demo: openaiService.usingDemoMode
      }
    });
  } catch (error) {
    console.error('Generate itinerary error:', error);
    res.status(500).json({ error: 'Failed to generate itinerary' });
  }
};

// Save itinerary to trip
exports.saveItinerary = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { itinerary } = req.body;

    const trip = await Trip.findOne({
      _id: tripId,
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId, 'members.role': { $in: ['owner', 'editor'] } }
      ]
    });

    if (!trip) {
      return res.status(404).json({ error: 'Trip not found or permission denied' });
    }

    trip.itinerary = itinerary;
    trip.aiGenerated = true;
    await trip.save();

    res.json({
      success: true,
      message: 'Itinerary saved successfully',
      trip
    });
  } catch (error) {
    console.error('Save itinerary error:', error);
    res.status(500).json({ error: 'Failed to save itinerary' });
  }
};

// Get recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const { destination, interests = '' } = req.query;
    
    if (!destination) {
      return res.status(400).json({ error: 'Destination is required' });
    }

    const interestArray = interests ? interests.split(',') : [];
    
    const recommendations = await openaiService.getDestinationRecommendations(
      destination,
      interestArray
    );

    res.json({
      success: true,
      destination,
      recommendations
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
};