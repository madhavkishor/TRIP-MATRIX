const { Configuration, OpenAIApi } = require('openai');

class AIService {
  constructor() {
    if (process.env.OPENAI_API_KEY) {
      try {
        const configuration = new Configuration({
          apiKey: process.env.OPENAI_API_KEY,
        });
        this.openai = new OpenAIApi(configuration);
        this.enabled = true;
        console.log('✅ AI Service initialized with OpenAI');
      } catch (error) {
        console.error('Failed to initialize OpenAI:', error);
        this.enabled = false;
        this.openai = null;
      }
    } else {
      console.warn('⚠️ OpenAI API key not found. Using mock AI service.');
      this.enabled = false;
      this.openai = null;
    }
  }

  async generateItinerary(params) {
    if (!this.enabled || !this.openai) {
      return this.generateMockItinerary(params);
    }

    try {
      const { destination, days, budget, travelers, interests, travelType, pace, constraints } = params;
      
      const prompt = this.buildItineraryPrompt({
        destination,
        days,
        budget,
        travelers,
        interests,
        travelType,
        pace,
        constraints
      });

      console.log('Generating AI itinerary for:', destination);

      const response = await this.openai.createChatCompletion({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a professional travel planner with expertise in creating detailed, practical, and enjoyable travel itineraries."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 3000,
      });

      const content = response.data.choices[0].message.content;
      const itinerary = this.parseItineraryResponse(content, params);
      
      console.log('✅ AI itinerary generated successfully');
      return itinerary;
    } catch (error) {
      console.error('OpenAI API Error:', error.message);
      console.log('Falling back to mock itinerary...');
      return this.generateMockItinerary(params);
    }
  }

  buildItineraryPrompt(params) {
    const {
      destination,
      days,
      budget,
      travelers,
      interests = [],
      travelType = 'leisure',
      pace = 'moderate',
      constraints = {}
    } = params;

    const budgetPerPerson = budget && travelers ? Math.floor(budget / travelers) : null;
    const budgetNote = budgetPerPerson ? 
      `Budget: $${budget} total ($${budgetPerPerson} per person for ${travelers} travelers)` : 
      'No specific budget constraints';

    return `
      Create a detailed ${days}-day travel itinerary for ${destination}.

      TRAVELER PROFILE:
      - Type: ${travelType} travel
      - Pace: ${pace}
      - Interests: ${interests.length > 0 ? interests.join(', ') : 'General sightseeing'}
      - ${budgetNote}
      ${constraints.accessibility ? '- Accessibility requirements: Yes' : ''}
      ${constraints.dietary ? `- Dietary restrictions: ${constraints.dietary.join(', ')}` : ''}
      ${constraints.budgetStrict ? '- Strict budget adherence required' : ''}

      ITINERARY REQUIREMENTS:
      1. Create a day-by-day schedule with specific times
      2. Include a mix of activities (sightseeing, food, cultural experiences)
      3. Consider travel time between locations
      4. Include estimated costs for major activities
      5. Suggest local restaurants with price ranges
      6. Include practical tips and recommendations
      7. Consider opening hours and best times to visit

      FORMAT REQUIREMENTS:
      Return the response in this JSON structure:
      {
        "summary": "Brief trip overview",
        "dailyItineraries": [
          {
            "day": 1,
            "theme": "Day theme",
            "activities": [
              {
                "time": "HH:MM",
                "title": "Activity name",
                "description": "Detailed description",
                "type": "sightseeing|food|transport|accommodation|activity|shopping",
                "location": "Location name",
                "estimatedCost": 0,
                "duration": "X hours",
                "notes": "Any important notes"
              }
            ]
          }
        ],
        "totalEstimatedCost": ${budget || 0},
        "travelTips": ["Tip 1", "Tip 2"],
        "packingSuggestions": ["Item 1", "Item 2"]
      }

      Make the itinerary realistic, enjoyable, and practical!
    `;
  }

  parseItineraryResponse(content, params) {
    try {
      let cleanedContent = content;
      
      // Remove markdown code blocks
      cleanedContent = cleanedContent.replace(/```json\n?/g, '');
      cleanedContent = cleanedContent.replace(/```\n?/g, '');
      
      // Extract JSON
      const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in response');
      }
      
      const itinerary = JSON.parse(jsonMatch[0]);
      
      // Add metadata
      itinerary.metadata = {
        generatedAt: new Date().toISOString(),
        model: 'gpt-3.5-turbo',
        params,
        version: '1.0'
      };
      
      // Calculate estimated costs if not provided
      if (!itinerary.totalEstimatedCost && params.budget) {
        itinerary.totalEstimatedCost = params.budget;
      }
      
      // Ensure all required fields exist
      itinerary.dailyItineraries = itinerary.dailyItineraries || [];
      itinerary.travelTips = itinerary.travelTips || [];
      itinerary.packingSuggestions = itinerary.packingSuggestions || [];
      
      return itinerary;
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      console.log('Raw content:', content.substring(0, 500));
      return this.generateMockItinerary(params);
    }
  }

  generateMockItinerary(params = {}) {
    const destination = params.destination || 'Paris, France';
    const days = params.days || 3;
    const travelers = params.travelers || 2;
    const budget = params.budget || 1000;
    
    const dailyActivities = [
      {
        time: "9:00 AM",
        title: "Breakfast at Local Cafe",
        description: "Start your day with traditional breakfast and coffee at a charming local cafe.",
        type: "food",
        location: "City Center",
        estimatedCost: 20,
        duration: "1 hour",
        notes: "Try the local specialty pastry"
      },
      {
        time: "10:30 AM",
        title: "City Tour",
        description: "Guided walking tour of main attractions and historical sites.",
        type: "sightseeing",
        location: "Historical District",
        estimatedCost: 40,
        duration: "3 hours",
        notes: "Wear comfortable walking shoes"
      },
      {
        time: "2:00 PM",
        title: "Lunch at Traditional Restaurant",
        description: "Authentic local cuisine at a highly-rated restaurant.",
        type: "food",
        location: "Old Town",
        estimatedCost: 35,
        duration: "1.5 hours",
        notes: "Reservation recommended"
      },
      {
        time: "4:00 PM",
        title: "Museum Visit",
        description: "Explore local art and history at the city's premier museum.",
        type: "sightseeing",
        location: "Art Museum",
        estimatedCost: 25,
        duration: "2 hours",
        notes: "Audio guide available"
      },
      {
        time: "7:00 PM",
        title: "Dinner Experience",
        description: "Fine dining at a restaurant with local specialties.",
        type: "food",
        location: "Waterfront District",
        estimatedCost: 50,
        duration: "2 hours",
        notes: "Dress code: Smart casual"
      }
    ];

    const dailyItineraries = Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      theme: i === 0 ? 'Arrival & First Impressions' : 
             i === days - 1 ? 'Farewell & Departure' : 
             'Exploring Local Culture',
      activities: dailyActivities.map(activity => ({
        ...activity,
        estimatedCost: Math.round(activity.estimatedCost * (travelers / 2))
      }))
    }));

    return {
      summary: `A wonderful ${days}-day ${params.travelType || 'leisure'} trip to ${destination}. Perfect for ${travelers} travelers with a budget of $${budget}.`,
      dailyItineraries,
      totalEstimatedCost: days * 150 * travelers,
      travelTips: [
        "Learn basic local phrases",
        "Carry local currency",
        "Keep copies of important documents",
        "Download offline maps",
        "Reserve popular attractions in advance"
      ],
      packingSuggestions: [
        "Comfortable walking shoes",
        "Weather-appropriate clothing",
        "Power adapter",
        "Portable charger",
        "Travel insurance documents",
        "Basic first aid kit"
      ],
      metadata: {
        generatedAt: new Date().toISOString(),
        model: 'mock',
        params,
        version: '1.0',
        note: 'Mock data - add OPENAI_API_KEY for AI features'
      }
    };
  }

  async getRecommendations(destination, interests = [], type = 'activities') {
    if (!this.enabled || !this.openai) {
      return this.getMockRecommendations(destination, interests);
    }

    try {
      const prompt = `
        Suggest travel recommendations for ${destination} based on interests: ${interests.join(', ')}.
        Type: ${type}
        
        Format as JSON array of objects with:
        - name: Recommendation name
        - description: Brief description
        - type: Type of recommendation
        - whyRecommended: Why it's a good choice
        - estimatedCost: Cost range
        - bestTime: Best time to visit
      `;

      const response = await this.openai.createChatCompletion({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a travel recommendation engine. Provide specific, practical recommendations."
          },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      const content = response.data.choices[0].message.content;
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        return {
          destination,
          recommendations: JSON.parse(jsonMatch[0]),
          generatedAt: new Date().toISOString()
        };
      }
      
      throw new Error('Invalid response format');
    } catch (error) {
      console.error('AI recommendations error:', error);
      return this.getMockRecommendations(destination, interests);
    }
  }

  getMockRecommendations(destination, interests = []) {
    const mockRecommendations = [
      {
        name: "Historical City Tour",
        description: "Guided tour of historical landmarks and cultural sites",
        type: "sightseeing",
        whyRecommended: "Great introduction to the city's history and culture",
        estimatedCost: "$30-50 per person",
        bestTime: "Morning hours"
      },
      {
        name: "Local Food Market",
        description: "Explore fresh produce and local delicacies at the central market",
        type: "food",
        whyRecommended: "Authentic local experience and great photo opportunities",
        estimatedCost: "$10-30 per person",
        bestTime: "Late morning"
      },
      {
        name: "Sunset Viewpoint",
        description: "Breathtaking views of the city at sunset",
        type: "sightseeing",
        whyRecommended: "Best panoramic views and perfect for photography",
        estimatedCost: "Free",
        bestTime: "Evening before sunset"
      },
      {
        name: "Traditional Cooking Class",
        description: "Learn to cook local dishes from expert chefs",
        type: "activity",
        whyRecommended: "Interactive cultural experience and skill learning",
        estimatedCost: "$60-100 per person",
        bestTime: "Afternoon"
      }
    ];

    // Filter based on interests if provided
    let filtered = mockRecommendations;
    if (interests.length > 0) {
      filtered = mockRecommendations.filter(rec => 
        interests.some(interest => 
          rec.type.toLowerCase().includes(interest.toLowerCase()) ||
          rec.description.toLowerCase().includes(interest.toLowerCase())
        )
      );
    }

    return {
      destination,
      recommendations: filtered,
      generatedAt: new Date().toISOString(),
      note: 'Mock recommendations - add OPENAI_API_KEY for AI features'
    };
  }
}

module.exports = new AIService();