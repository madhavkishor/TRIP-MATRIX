const axios = require('axios');

class WeatherService {
  constructor() {
    this.apiKey = process.env.WEATHER_API_KEY;
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
  }

  async getForecast(location, days = 5) {
    if (!this.apiKey) {
      console.warn('⚠️ Weather API key not found. Using mock weather data.');
      return this.getMockForecast(location, days);
    }

    try {
      // First, get coordinates for the location
      const geocodeResponse = await axios.get('http://api.openweathermap.org/geo/1.0/direct', {
        params: {
          q: location,
          limit: 1,
          appid: this.apiKey
        }
      });

      if (!geocodeResponse.data || geocodeResponse.data.length === 0) {
        throw new Error(`Location not found: ${location}`);
      }

      const { lat, lon, name, country } = geocodeResponse.data[0];

      // Get forecast
      const forecastResponse = await axios.get(`${this.baseUrl}/forecast`, {
        params: {
          lat,
          lon,
          appid: this.apiKey,
          units: 'metric', // Use metric units
          cnt: Math.min(days * 8, 40) // Limit to requested days
        }
      });

      return this.formatForecast(forecastResponse.data, name, country);
    } catch (error) {
      console.error('Weather API Error:', error.message);
      return this.getMockForecast(location, days);
    }
  }

  formatForecast(data, city, country) {
    const dailyForecasts = [];
    const forecastsByDay = {};
    
    // Group forecasts by day
    data.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const dayKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
      
      if (!forecastsByDay[dayKey]) {
        forecastsByDay[dayKey] = {
          date,
          temps: [],
          feelsLike: [],
          humidity: [],
          conditions: [],
          windSpeeds: [],
          forecasts: []
        };
      }
      
      forecastsByDay[dayKey].temps.push(item.main.temp);
      forecastsByDay[dayKey].feelsLike.push(item.main.feels_like);
      forecastsByDay[dayKey].humidity.push(item.main.humidity);
      forecastsByDay[dayKey].conditions.push(item.weather[0].main);
      forecastsByDay[dayKey].windSpeeds.push(item.wind.speed);
      
      forecastsByDay[dayKey].forecasts.push({
        time: date,
        temp: Math.round(item.main.temp),
        feelsLike: Math.round(item.main.feels_like),
        humidity: item.main.humidity,
        condition: item.weather[0].main,
        description: item.weather[0].description,
        icon: `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`,
        windSpeed: item.wind.speed,
        windDirection: this.getWindDirection(item.wind.deg),
        pressure: item.main.pressure,
        clouds: item.clouds.all
      });
    });

    // Create daily summaries
    Object.keys(forecastsByDay).forEach(dayKey => {
      const day = forecastsByDay[dayKey];
      
      // Find the most frequent condition for the day
      const mostFrequentCondition = this.getMostFrequent(day.conditions);
      
      // Find the forecast closest to noon for the icon
      const noonForecast = day.forecasts.find(f => {
        const hours = f.time.getHours();
        return hours >= 11 && hours <= 13;
      }) || day.forecasts[Math.floor(day.forecasts.length / 2)];
      
      dailyForecasts.push({
        date: day.date,
        high: Math.round(Math.max(...day.temps)),
        low: Math.round(Math.min(...day.temps)),
        avg: Math.round(day.temps.reduce((a, b) => a + b) / day.temps.length),
        feelsLike: Math.round(day.feelsLike.reduce((a, b) => a + b) / day.feelsLike.length),
        condition: mostFrequentCondition,
        description: noonForecast?.description || '',
        icon: noonForecast?.icon || `https://openweathermap.org/img/wn/01d@2x.png`,
        humidity: Math.round(day.humidity.reduce((a, b) => a + b) / day.humidity.length),
        windSpeed: Math.round(day.windSpeeds.reduce((a, b) => a + b) / day.windSpeeds.length * 10) / 10,
        hourly: day.forecasts.map(f => ({
          time: f.time.getHours().toString().padStart(2, '0') + ':00',
          temp: f.temp,
          condition: f.condition,
          icon: f.icon,
          description: f.description
        }))
      });
    });

    // Sort by date and limit to requested days
    dailyForecasts.sort((a, b) => a.date - b.date);
    
    return {
      city,
      country,
      coordinates: {
        lat: data.city.coord.lat,
        lon: data.city.coord.lon
      },
      forecasts: dailyForecasts.slice(0, days),
      updatedAt: new Date().toISOString(),
      source: 'OpenWeatherMap'
    };
  }

  getMostFrequent(arr) {
    const frequency = {};
    let maxFreq = 0;
    let mostFrequent = arr[0];
    
    arr.forEach(item => {
      frequency[item] = (frequency[item] || 0) + 1;
      if (frequency[item] > maxFreq) {
        maxFreq = frequency[item];
        mostFrequent = item;
      }
    });
    
    return mostFrequent;
  }

  getWindDirection(degrees) {
    if (degrees >= 337.5 || degrees < 22.5) return 'N';
    if (degrees >= 22.5 && degrees < 67.5) return 'NE';
    if (degrees >= 67.5 && degrees < 112.5) return 'E';
    if (degrees >= 112.5 && degrees < 157.5) return 'SE';
    if (degrees >= 157.5 && degrees < 202.5) return 'S';
    if (degrees >= 202.5 && degrees < 247.5) return 'SW';
    if (degrees >= 247.5 && degrees < 292.5) return 'W';
    return 'NW';
  }

  getMockForecast(location, days = 5) {
    const [city, country] = location.split(',').map(s => s.trim());
    const forecasts = [];
    const today = new Date();
    
    const conditions = ['Clear', 'Clouds', 'Rain', 'Partly Cloudy', 'Sunny', 'Light Rain'];
    const icons = ['01d', '02d', '03d', '04d', '09d', '10d', '11d', '13d'];
    
    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const condition = conditions[Math.floor(Math.random() * conditions.length)];
      const baseTemp = 20 + Math.random() * 10;
      const variation = 5;
      
      forecasts.push({
        date,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        high: Math.round(baseTemp + variation),
        low: Math.round(baseTemp - variation),
        avg: Math.round(baseTemp),
        feelsLike: Math.round(baseTemp + Math.random() * 2),
        condition,
        description: this.getConditionDescription(condition),
        icon: `https://openweathermap.org/img/wn/${icons[Math.floor(Math.random() * icons.length)]}@2x.png`,
        humidity: Math.round(40 + Math.random() * 40),
        windSpeed: Math.round(1 + Math.random() * 10 * 10) / 10,
        windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
        hourly: Array.from({ length: 8 }, (_, j) => ({
          time: (j * 3).toString().padStart(2, '0') + ':00',
          temp: Math.round(baseTemp - variation + (j * variation / 4)),
          condition,
          icon: `https://openweathermap.org/img/wn/${icons[Math.floor(Math.random() * icons.length)]}.png`,
          description: this.getConditionDescription(condition)
        }))
      });
    }
    
    return {
      city: city || 'Demo City',
      country: country || 'Demo Country',
      coordinates: {
        lat: 48.8566 + (Math.random() - 0.5),
        lon: 2.3522 + (Math.random() - 0.5)
      },
      forecasts,
      updatedAt: new Date().toISOString(),
      source: 'Mock Data',
      note: 'Add WEATHER_API_KEY in .env for real weather data'
    };
  }

  getConditionDescription(condition) {
    const descriptions = {
      'Clear': 'Clear skies, perfect for outdoor activities',
      'Clouds': 'Cloudy with occasional breaks of sun',
      'Rain': 'Light rain expected, bring an umbrella',
      'Partly Cloudy': 'Mix of sun and clouds',
      'Sunny': 'Bright and sunny day',
      'Light Rain': 'Occasional light showers'
    };
    
    return descriptions[condition] || 'Generally pleasant weather';
  }

  async getCurrentWeather(location) {
    if (!this.apiKey) {
      return this.getMockCurrentWeather(location);
    }

    try {
      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: 'metric'
        }
      });

      return {
        temp: Math.round(response.data.main.temp),
        feelsLike: Math.round(response.data.main.feels_like),
        condition: response.data.weather[0].main,
        description: response.data.weather[0].description,
        icon: `https://openweathermap.org/img/wn/${response.data.weather[0].icon}@2x.png`,
        humidity: response.data.main.humidity,
        windSpeed: response.data.wind.speed,
        pressure: response.data.main.pressure,
        visibility: response.data.visibility / 1000, // Convert to km
        updatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Current weather API error:', error.message);
      return this.getMockCurrentWeather(location);
    }
  }

  getMockCurrentWeather(location) {
    const conditions = ['Clear', 'Clouds', 'Rain', 'Partly Cloudy'];
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    const temp = 20 + Math.random() * 10;
    
    return {
      temp: Math.round(temp),
      feelsLike: Math.round(temp + Math.random() * 2),
      condition,
      description: this.getConditionDescription(condition),
      icon: `https://openweathermap.org/img/wn/01d@2x.png`,
      humidity: Math.round(40 + Math.random() * 40),
      windSpeed: Math.round(1 + Math.random() * 10 * 10) / 10,
      pressure: 1013,
      visibility: 10,
      updatedAt: new Date().toISOString(),
      note: 'Mock data - add WEATHER_API_KEY for real weather'
    };
  }

  getWeatherAdvice(condition, temp) {
    const advice = [];
    
    if (condition.includes('Rain')) {
      advice.push('🌧️ Bring an umbrella or raincoat');
      advice.push('👟 Wear waterproof shoes');
    }
    
    if (condition.includes('Clear') || condition.includes('Sunny')) {
      advice.push('☀️ Wear sunscreen and sunglasses');
      advice.push('💧 Stay hydrated');
    }
    
    if (temp > 30) {
      advice.push('🥵 Stay in shade during peak hours');
      advice.push('👕 Wear light, breathable clothing');
    } else if (temp < 10) {
      advice.push('🥶 Dress in layers to stay warm');
      advice.push('🧤 Don\'t forget gloves and a hat');
    }
    
    if (condition.includes('Cloud')) {
      advice.push('⛅ Perfect weather for photography');
    }
    
    return advice;
  }
}

module.exports = new WeatherService();