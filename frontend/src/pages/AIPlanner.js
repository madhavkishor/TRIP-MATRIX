import React, { useState } from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Slider,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Divider,
  Alert,
  LinearProgress
} from '@mui/material';
import {
  SmartToy as AIIcon,
  Add as AddIcon,
  LocationOn as LocationIcon,
  DirectionsRun as PaceIcon,
  Favorite as FavoriteIcon,
  Flight as FlightIcon,
  Hotel as HotelIcon,
  Restaurant as RestaurantIcon,
  Attractions as AttractionsIcon,
  ShoppingBag as ShoppingIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripsContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AIPlanner = () => {
  const { user } = useAuth();
  const { createTrip } = useTrips();
  const navigate = useNavigate();
  
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [itinerary, setItinerary] = useState(null);
  
  const [formData, setFormData] = useState({
    destination: '',
    days: 5,
    travelers: 2,
    budget: 2000,
    travelType: 'leisure',
    pace: 'moderate',
    interests: [],
    constraints: {
      accessibility: false,
      dietary: [],
      budgetStrict: false
    }
  });

  const travelTypes = [
    'leisure', 'business', 'adventure', 'family', 
    'backpacking', 'honeymoon', 'solo', 'couple',
    'luxury', 'budget'
  ];

  const interestOptions = [
    'culture', 'nature', 'food', 'shopping', 
    'adventure', 'history', 'art', 'music',
    'beach', 'hiking', 'photography', 'relaxation'
  ];

  const dietaryOptions = [
    'vegetarian', 'vegan', 'gluten-free', 'halal',
    'kosher', 'dairy-free', 'nut-free'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInterestsChange = (event) => {
    const {
      target: { value },
    } = event;
    setFormData(prev => ({
      ...prev,
      interests: typeof value === 'string' ? value.split(',') : value,
    }));
  };

  const handleConstraintChange = (constraint, value) => {
    setFormData(prev => ({
      ...prev,
      constraints: {
        ...prev.constraints,
        [constraint]: value
      }
    }));
  };

  const handleDietaryChange = (event) => {
    const {
      target: { value },
    } = event;
    setFormData(prev => ({
      ...prev,
      constraints: {
        ...prev.constraints,
        dietary: typeof value === 'string' ? value.split(',') : value,
      }
    }));
  };

  const handleGenerate = async () => {
    if (!formData.destination) {
      toast.error('Please enter a destination');
      return;
    }

    setLoading(true);
    
    try {
      // Simulate API call
      setTimeout(() => {
        const demoItinerary = generateDemoItinerary();
        setItinerary(demoItinerary);
        setActiveStep(2);
        toast.success('Itinerary generated successfully!');
        setLoading(false);
      }, 2000);
      
    } catch (error) {
      console.error('Failed to generate itinerary:', error);
      toast.error('Failed to generate itinerary');
      setLoading(false);
    }
  };

  const generateDemoItinerary = () => {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + formData.days);
    
    return {
      summary: `A wonderful ${formData.days}-day ${formData.travelType} trip to ${formData.destination}. Perfect for ${formData.travelers} travelers with a budget of $${formData.budget}.`,
      dailyItineraries: Array.from({ length: formData.days }, (_, i) => ({
        day: i + 1,
        theme: i === 0 ? 'Arrival & First Impressions' : 
               i === formData.days - 1 ? 'Farewell & Departure' : 
               'Exploring Local Culture',
        activities: [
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
          }
        ]
      })),
      totalEstimatedCost: formData.days * 150 * formData.travelers,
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
      ],
      demo: true
    };
  };

  const handleSaveToTrip = async () => {
    // Check if user is logged in
    if (!user) {
      toast.error('Please login to save trips');
      navigate('/login');
      return;
    }

    try {
      if (!itinerary) {
        toast.error('No itinerary to save');
        return;
      }

      setSaveLoading(true);

      // Calculate dates
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + formData.days);

      // Format dates as YYYY-MM-DD
      const formatDate = (date) => {
        return date.toISOString().split('T')[0];
      };

      // Create trip data from AI itinerary
      const newTripData = {
        title: `${formData.days}-Day ${formData.travelType} Trip to ${formData.destination}`,
        destination: formData.destination,
        description: itinerary.summary || `A ${formData.days}-day trip to ${formData.destination}`,
        budget: parseFloat(formData.budget),
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        days: formData.days,
        members: formData.travelers,
        category: formData.travelType,
        status: 'upcoming',
        progress: 0,
        aiGenerated: true,
        itinerary: itinerary,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=500'
      };

      console.log('Saving AI itinerary as trip:', newTripData);

      // Use createTrip from context
      const createdTrip = await createTrip(newTripData);
      
      if (createdTrip) {
        toast.success('Trip created from AI itinerary!');
        
        // Navigate to the new trip after a short delay
        setTimeout(() => {
          navigate(`/trips/${createdTrip._id || createdTrip.id}`);
        }, 1000);
      } else {
        toast.error('Failed to create trip');
      }
      
    } catch (error) {
      console.error('Failed to save trip:', error);
      toast.error('Failed to save trip. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDownload = () => {
    if (!itinerary) {
      toast.error('No itinerary to download');
      return;
    }
    
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(itinerary, null, 2)], {type: 'application/json'});
    element.href = URL.createObjectURL(file);
    element.download = `trip-itinerary-${formData.destination}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(element);
    element.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(element);
      URL.revokeObjectURL(element.href);
    }, 100);
    
    toast.success('Itinerary downloaded!');
  };

  const steps = ['Trip Details', 'Preferences', 'AI Itinerary'];

  // Helper functions
  const getActivityIcon = (type) => {
    switch (type) {
      case 'flight': return <FlightIcon />;
      case 'hotel': return <HotelIcon />;
      case 'food': return <RestaurantIcon />;
      case 'sightseeing': return <AttractionsIcon />;
      case 'shopping': return <ShoppingIcon />;
      default: return <FavoriteIcon />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'flight': return '#6366f1';
      case 'hotel': return '#10b981';
      case 'food': return '#f59e0b';
      case 'sightseeing': return '#ef4444';
      case 'shopping': return '#8b5cf6';
      default: return '#94a3b8';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
          <AIIcon sx={{ fontSize: 48, color: 'primary.main' }} />
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            AI Trip Planner
          </Typography>
        </Box>
        <Typography variant="h6" color="text.secondary">
          Let AI create your perfect travel itinerary
        </Typography>
      </Box>

      {/* Stepper */}
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Step 1: Trip Details */}
      {activeStep === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Trip Details
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Destination *"
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., Paris, France"
                  InputProps={{
                    startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                  required
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Travel Type"
                  name="travelType"
                  select
                  value={formData.travelType}
                  onChange={handleInputChange}
                >
                  {travelTypes.map(type => (
                    <MenuItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ px: 2 }}>
                  <Typography gutterBottom>
                    Duration: {formData.days} days
                  </Typography>
                  <Slider
                    value={formData.days}
                    onChange={(e, value) => setFormData(prev => ({ ...prev, days: value }))}
                    min={1}
                    max={30}
                    marks={[
                      { value: 1, label: '1' },
                      { value: 7, label: '7' },
                      { value: 14, label: '14' },
                      { value: 30, label: '30' }
                    ]}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ px: 2 }}>
                  <Typography gutterBottom>
                    Travelers: {formData.travelers}
                  </Typography>
                  <Slider
                    value={formData.travelers}
                    onChange={(e, value) => setFormData(prev => ({ ...prev, travelers: value }))}
                    min={1}
                    max={10}
                    marks={[
                      { value: 1, label: '1' },
                      { value: 2, label: '2' },
                      { value: 4, label: '4' },
                      { value: 10, label: '10' }
                    ]}
                  />
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ px: 2 }}>
                  <Typography gutterBottom>
                    Budget: ${formData.budget.toLocaleString()}
                  </Typography>
                  <Slider
                    value={formData.budget}
                    onChange={(e, value) => setFormData(prev => ({ ...prev, budget: value }))}
                    min={500}
                    max={10000}
                    step={500}
                    marks={[
                      { value: 1000, label: '$1k' },
                      { value: 3000, label: '$3k' },
                      { value: 5000, label: '$5k' },
                      { value: 10000, label: '$10k' }
                    ]}
                  />
                </Box>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
              <Button
                variant="contained"
                onClick={() => setActiveStep(1)}
                disabled={!formData.destination}
              >
                Next: Preferences
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Preferences */}
      {activeStep === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Travel Preferences
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Interests</InputLabel>
                  <Select
                    multiple
                    value={formData.interests}
                    onChange={handleInterestsChange}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {interestOptions.map((interest) => (
                      <MenuItem key={interest} value={interest}>
                        <Checkbox checked={formData.interests.indexOf(interest) > -1} />
                        <ListItemText primary={interest} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Pace"
                  name="pace"
                  select
                  value={formData.pace}
                  onChange={handleInputChange}
                  InputProps={{
                    startAdornment: <PaceIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                >
                  <MenuItem value="relaxed">Relaxed (Chill pace)</MenuItem>
                  <MenuItem value="moderate">Moderate (Balanced)</MenuItem>
                  <MenuItem value="fast">Fast (Packed schedule)</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Special Requirements
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.constraints.accessibility}
                          onChange={(e) => handleConstraintChange('accessibility', e.target.checked)}
                        />
                      }
                      label="Accessibility needs"
                    />
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.constraints.budgetStrict}
                          onChange={(e) => handleConstraintChange('budgetStrict', e.target.checked)}
                        />
                      }
                      label="Strict budget adherence"
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Dietary Restrictions</InputLabel>
                  <Select
                    multiple
                    value={formData.constraints.dietary}
                    onChange={handleDietaryChange}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {dietaryOptions.map((diet) => (
                      <MenuItem key={diet} value={diet}>
                        <Checkbox checked={formData.constraints.dietary.indexOf(diet) > -1} />
                        <ListItemText primary={diet} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button onClick={() => setActiveStep(0)}>
                Back
              </Button>
              <Button
                variant="contained"
                onClick={handleGenerate}
                disabled={loading || !formData.destination}
                startIcon={loading ? null : <AIIcon />}
              >
                {loading ? 'Generating...' : 'Generate Itinerary'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Step 3: AI Itinerary */}
      {activeStep === 2 && itinerary && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5">
              Your AI-Generated Itinerary
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                startIcon={<RefreshIcon />}
                onClick={handleGenerate}
                disabled={loading}
              >
                Regenerate
              </Button>
              <Button
                startIcon={<DownloadIcon />}
                onClick={handleDownload}
                variant="outlined"
              >
                Download
              </Button>
              <Button
                startIcon={<AddIcon />}
                onClick={handleSaveToTrip}
                variant="contained"
                disabled={saveLoading}
              >
                {saveLoading ? 'Saving...' : 'Save as Trip'}
              </Button>
            </Box>
          </Box>

          {itinerary.demo && (
            <Alert severity="info" sx={{ mb: 3 }}>
              This is a demo itinerary. Add your OpenAI API key for AI-generated itineraries.
            </Alert>
          )}

          {/* Itinerary Summary */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Trip Summary
              </Typography>
              <Typography paragraph>
                {itinerary.summary}
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Total Cost
                  </Typography>
                  <Typography variant="h6" color="primary">
                    ${itinerary.totalEstimatedCost?.toLocaleString() || '0'}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Duration
                  </Typography>
                  <Typography variant="h6">
                    {formData.days} days
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Travelers
                  </Typography>
                  <Typography variant="h6">
                    {formData.travelers}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Daily Budget
                  </Typography>
                  <Typography variant="h6">
                    ${Math.round((itinerary.totalEstimatedCost || 0) / formData.days)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Daily Itineraries */}
          {itinerary.dailyItineraries?.map((day) => (
            <Card key={day.day} sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h6">
                      Day {day.day}: {day.theme}
                    </Typography>
                  </Box>
                  <Chip label={`${day.activities?.length || 0} activities`} />
                </Box>

                <Divider sx={{ mb: 3 }} />

                {day.activities?.map((activity, index) => (
                  <Paper key={index} sx={{ p: 2, mb: 2, backgroundColor: 'background.default' }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={2}>
                        <Typography variant="h6" color="primary">
                          {activity.time}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {activity.duration}
                        </Typography>
                      </Grid>
                      
                      <Grid item xs={12} md={1}>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          backgroundColor: getActivityColor(activity.type),
                          color: 'white'
                        }}>
                          {getActivityIcon(activity.type)}
                        </Box>
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle1" gutterBottom>
                          {activity.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {activity.description}
                        </Typography>
                        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                          📍 {activity.location}
                        </Typography>
                        {activity.notes && (
                          <Typography variant="caption" color="warning.main" display="block">
                            💡 {activity.notes}
                          </Typography>
                        )}
                      </Grid>
                      
                      <Grid item xs={12} md={3}>
                        <Typography variant="h6" align="right">
                          ${activity.estimatedCost}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                ))}
              </CardContent>
            </Card>
          ))}

          {/* Travel Tips & Packing */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Travel Tips
                  </Typography>
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {itinerary.travelTips?.map((tip, index) => (
                      <li key={index}>
                        <Typography variant="body2">{tip}</Typography>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Packing Suggestions
                  </Typography>
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {itinerary.packingSuggestions?.map((item, index) => (
                      <li key={index}>
                        <Typography variant="body2">{item}</Typography>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 4 }}>
            <Button onClick={() => setActiveStep(0)} variant="outlined">
              Start Over
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveToTrip}
              startIcon={<AddIcon />}
              disabled={saveLoading}
            >
              {saveLoading ? 'Saving...' : 'Save as New Trip'}
            </Button>
          </Box>
        </Box>
      )}

      {loading && (
        <Box sx={{ mt: 3 }}>
          <LinearProgress />
          <Typography align="center" sx={{ mt: 2 }}>
            AI is planning your perfect trip...
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default AIPlanner;