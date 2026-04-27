# 🧭 TripMatrix - Smart Travel Planning & Management Suite

![TripMatrix Banner](https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80)

**TripMatrix** is an AI-powered comprehensive travel planning platform that consolidates itinerary creation, booking management, expense tracking, and collaborative features into a single intelligent suite.

## ✨ Features

### 🎯 Core Features
- **AI-Powered Itinerary Generator** - Create smart travel plans with natural language
- **Unified Booking System** - Aggregate flights, hotels, activities
- **Real-time Collaboration** - Plan trips with friends & family
- **Smart Expense Tracking** - Multi-currency, receipt scanning
- **Weather Integration** - Real-time forecasts for destinations
- **Personalized Recommendations** - AI suggests activities based on preferences

### 🚀 Advanced Features
- **Real-time Chat** - Built-in messaging for trip groups
- **Expense Splitting** - Automatically split costs among travelers
- **Interactive Maps** - Visual trip planning with maps
- **Offline Access** - Access itineraries without internet
- **Progress Tracking** - Track trip completion status

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Socket.IO** for real-time features
- **JWT** for authentication
- **OpenAI API** for AI features
- **OpenWeatherMap API** for weather

### Frontend
- **React.js** with Hooks
- **Material-UI** for components
- **Socket.IO Client** for real-time
- **Axios** for API calls
- **React Router** for navigation
- **Chart.js** for data visualization

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB 6.0+
- OpenAI API Key (for AI features)
- OpenWeatherMap API Key (for weather)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/tripmatrix.git
cd tripmatrix
Setup Backend

bash
cd backend
cp .env.example .env
# Edit .env with your API keys
npm install
npm start
Setup Frontend

bash
cd frontend
npm install
npm start
Using Docker (Recommended)

bash
# Copy environment variables
cp .env.example .env
# Edit .env with your API keys

# Start all services
docker-compose up -d
Environment Variables
Backend (.env)

env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tripmatrix
JWT_SECRET=your_secret_key
OPENAI_API_KEY=your_openai_key
WEATHER_API_KEY=your_weather_key
FRONTEND_URL=http://localhost:3000
Frontend (.env)

env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_WS_URL=ws://localhost:5000
REACT_APP_MAPBOX_TOKEN=your_mapbox_token
📱 Application Screenshots
Dashboard
https://via.placeholder.com/800x450/6366f1/ffffff?text=TripMatrix+Dashboard

AI Trip Planner
https://via.placeholder.com/800x450/10b981/ffffff?text=AI+Trip+Planner

Trip Details
https://via.placeholder.com/800x450/8b5cf6/ffffff?text=Trip+Details+View

📁 Project Structure
text
tripmatrix/
├── backend/           # Node.js backend
│   ├── src/
│   │   ├── config/   # Database configuration
│   │   ├── models/   # MongoDB schemas
│   │   ├── routes/   # API routes
│   │   ├── controllers/ # Business logic
│   │   ├── middleware/ # Auth & error handling
│   │   ├── services/ # External service integration
│   │   └── utils/    # Helper functions
├── frontend/         # React frontend
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── pages/     # Page components
│   │   ├── context/   # React context providers
│   │   ├── services/  # API services
│   │   └── hooks/     # Custom React hooks
└── docker-compose.yml # Docker setup
🔧 Development
Backend Development
bash
cd backend
npm run dev  # Development with nodemon
npm test     # Run tests
npm run lint # Lint code
Frontend Development
bash
cd frontend
npm start    # Start development server
npm test     # Run tests
npm run build # Production build
📊 API Documentation
Authentication
http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/profile
Trips
http
GET    /api/trips           # List all trips
POST   /api/trips           # Create trip
GET    /api/trips/:id       # Get trip details
PUT    /api/trips/:id       # Update trip
DELETE /api/trips/:id       # Delete trip
AI Services
http
POST /api/ai/generate-itinerary  # Generate AI itinerary
POST /api/ai/save-itinerary      # Save AI itinerary
GET  /api/ai/recommendations     # Get recommendations
🤝 Contributing
Fork the repository

Create your feature branch (git checkout -b feature/AmazingFeature)

Commit your changes (git commit -m 'Add some AmazingFeature')

Push to the branch (git push origin feature/AmazingFeature)

Open a Pull Request

📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

🙏 Acknowledgments
Icons by Material-UI Icons

UI Components by Material-UI

Weather data by OpenWeatherMap

AI by OpenAI

📞 Support
For support, email support@tripmatrix.com or join our Discord server.

Built with ❤️ by the TripMatrix Team