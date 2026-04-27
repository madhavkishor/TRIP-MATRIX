const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    this.initialized = false;
    this.usingDemoMode = false;
    
    try {
      const apiKey = process.env.OPENAI_API_KEY;
      
      if (apiKey && apiKey.startsWith('sk-') && apiKey.length > 20) {
        // OpenAI v4+ initialization
        this.openai = new OpenAI({
          apiKey: apiKey,
        });
        this.initialized = true;
        console.log('✅ OpenAI initialized successfully');
      } else {
        console.warn('⚠️ OpenAI API key not found or invalid. Using demo mode.');
        this.usingDemoMode = true;
        this.initialized = false;
      }
    } catch (error) {
      console.error('❌ Failed to initialize OpenAI:', error.message);
      this.usingDemoMode = true;
      this.initialized = false;
    }
  }

  // Generate itinerary
  async generateItinerary(params) {
    if (!this.initialized || this.usingDemoMode) {
      return this.generateDemoItinerary(params);
    }

    try {
      const prompt = this.buildItineraryPrompt(params);
      
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a travel planning expert. Create detailed travel itineraries." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.generateDemoItinerary(params);
    }
  }

  // Build prompt for itinerary generation
  buildItineraryPrompt(params) {
    const { destination, days, budget, interests, travelers, pace } = params;
    
    return `Create a detailed ${days}-day travel itinerary for ${destination}.
Budget: ${budget}
Travelers: ${travelers}
Pace: ${pace || 'moderate'}
Interests: ${interests?.join(', ') || 'general tourism'}

Return a JSON object with:
{
  "summary": "Brief trip overview",
  "dailyItineraries": [
    {
      "day": 1,
      "theme": "Theme of the day",
      "activities": [
        {
          "time": "9:00 AM",
          "title": "Activity title",
          "description": "Activity description",
          "type": "food|sightseeing|hotel|flight|shopping",
          "location": "Location name",
          "estimatedCost": 50,
          "duration": "2 hours"
        }
      ]
    }
  ],
  "totalEstimatedCost": 1000,
  "travelTips": ["Tip 1", "Tip 2"],
  "packingSuggestions": ["Item 1", "Item 2"]
}`;
  }

  // Generate demo itinerary
  generateDemoItinerary(params) {
    const { destination, days = 5, travelers = 2 } = params;
    
    const dailyItineraries = [];
    for (let i = 1; i <= days; i++) {
      dailyItineraries.push({
        day: i,
        theme: i === 1 ? 'Arrival & Exploration' : 
               i === days ? 'Farewell & Departure' : 
               `Day ${i} Adventures`,
        activities: [
          {
            time: "9:00 AM",
            title: "Breakfast at Local Cafe",
            description: "Start your day with local cuisine",
            type: "food",
            location: "City Center",
            estimatedCost: 25,
            duration: "1 hour"
          },
          {
            time: "11:00 AM",
            title: "City Tour",
            description: "Explore main attractions",
            type: "sightseeing",
            location: "Historical District",
            estimatedCost: 40,
            duration: "3 hours"
          },
          {
            time: "2:00 PM",
            title: "Lunch",
            description: "Traditional restaurant",
            type: "food",
            location: "Old Town",
            estimatedCost: 30,
            duration: "1.5 hours"
          },
          {
            time: "4:00 PM",
            title: "Museum Visit",
            description: "Cultural experience",
            type: "sightseeing",
            location: "Art Museum",
            estimatedCost: 20,
            duration: "2 hours"
          }
        ]
      });
    }

    return {
      summary: `A wonderful ${days}-day trip to ${destination} for ${travelers} travelers.`,
      dailyItineraries,
      totalEstimatedCost: days * 150 * travelers,
      travelTips: [
        "Learn basic local phrases",
        "Carry local currency",
        "Keep copies of important documents",
        "Download offline maps"
      ],
      packingSuggestions: [
        "Comfortable walking shoes",
        "Weather-appropriate clothing",
        "Power adapter",
        "Portable charger"
      ]
    };
  }

  // Get recommendations
  async getDestinationRecommendations(destination, interests) {
    if (!this.initialized || this.usingDemoMode) {
      return {
        attractions: [
          "Main City Square",
          "Historical Museum",
          "Local Market",
          "Scenic Viewpoint"
        ],
        restaurants: [
          "Traditional Restaurant",
          "Popular Cafe",
          "Fine Dining Experience"
        ],
        activities: interests?.map(i => `${i} experience in ${destination}`) || [
          "Guided Tour",
          "Cultural Show",
          "Cooking Class"
        ]
      };
    }

    try {
      const prompt = `Recommend attractions, restaurants, and activities in ${destination}${interests?.length ? ` focusing on ${interests.join(', ')}` : ''}. Return as JSON.`;
      
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 500
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('OpenAI recommendations error:', error);
      return this.generateDemoItinerary({ destination }).recommendations;
    }
  }
}

module.exports = new OpenAIService();