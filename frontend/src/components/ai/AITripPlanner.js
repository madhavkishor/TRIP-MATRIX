import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  IconButton,
  CircularProgress,
  Alert,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  LocationOn,
  CalendarToday,
  AttachMoney,
  Groups,
  LocalDining,
  Hiking,
  Museum,
  ShoppingBag,
  Spa,
  SportsSoccer,
  MusicNote,
  Palette,
  Science,
  Send,
  Refresh,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { aiService } from '../../services/api';

const interests = [
  { icon: <LocalDining />, label: 'Food & Dining', value: 'food' },
  { icon: <Museum />, label: 'History & Culture', value: 'culture' },
  { icon: <Hiking />, label: 'Adventure & Outdoors', value: 'adventure' },
  { icon: <ShoppingBag />, label: 'Shopping', value: 'shopping' },
  { icon: <Spa />, label: 'Wellness & Relaxation', value: 'wellness' },
  { icon: <SportsSoccer />, label: 'Sports & Activities', value: 'sports' },
  { icon: <MusicNote />, label: 'Music & Entertainment', value: 'entertainment' },
  { icon: <Palette />, label: 'Art & Architecture', value: 'art' },
  { icon: <Science />, label: 'Science & Technology', value: 'technology' },
];

const travelTypes = [
  { label: 'Leisure Vacation', value: 'leisure' },
  { label: 'Business Trip', value: 'business' },
  { label: 'Adventure Travel', value: 'adventure' },
  { label: 'Family Holiday', value: 'family' },
  { label: 'Romantic Getaway', value: 'romantic' },
  { label: 'Backpacking', value: 'backpacking' },
];

const budgetLevels = [
  { label: 'Budget', value: 'budget', range: '$500-$1000' },
  { label: 'Moderate', value: 'moderate', range: '$1000-$3000' },
  { label: 'Luxury', value: 'luxury', range: '$3000+' },
];

const steps = ['Destination', 'Details', 'Preferences', 'Generate'];

const AITripPlanner = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generatedItinerary, setGeneratedItinerary] = useState(null);

  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    travelers: 2,
    budgetLevel: 'moderate',
    budgetAmount: 2000,
    travelType: 'leisure',
    interests: [],
    pace: 'moderate',
    dietaryRestrictions: [],
    specialRequirements: '',
  });

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleInterestToggle = (interest) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await aiService.generateItinerary(formData);
      setGeneratedItinerary(response.data);
      handleNext();
    } catch (error) {
      console.error('Error generating itinerary:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTrip = async () => {
    // Save generated itinerary as a trip
    // Navigate to trip detail page
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Where do you want to go?
            </Typography>
            <TextField
              fullWidth
              label="Destination"
              placeholder="e.g., Paris, France or Bali, Indonesia"
              value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              InputProps={{
                startAdornment: <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
              sx={{ mb: 3 }}
            />

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Start Date"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: <CalendarToday sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="End Date"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Trip Details
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography gutterBottom>Number of Travelers</Typography>
                <Slider
                  value={formData.travelers}
                  onChange={(e, value) => setFormData({ ...formData, travelers: value })}
                  min={1}
                  max={10}
                  marks
                  valueLabelDisplay="auto"
                  sx={{ mb: 3 }}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography gutterBottom>Budget Level</Typography>
                <ToggleButtonGroup
                  value={formData.budgetLevel}
                  exclusive
                  onChange={(e, value) => setFormData({ ...formData, budgetLevel: value })}
                  fullWidth
                >
                  {budgetLevels.map((level) => (
                    <ToggleButton key={level.value} value={level.value}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="body2">{level.label}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {level.range}
                        </Typography>
                      </Box>
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Travel Type</InputLabel>
                  <Select
                    value={formData.travelType}
                    label="Travel Type"
                    onChange={(e) => setFormData({ ...formData, travelType: e.target.value })}
                  >
                    {travelTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Your Preferences
            </Typography>

            <Box sx={{ mb: 4 }}>
              <Typography gutterBottom>Interests</Typography>
              <Grid container spacing={1}>
                {interests.map((interest) => (
                  <Grid item key={interest.value}>
                    <Chip
                      icon={interest.icon}
                      label={interest.label}
                      onClick={() => handleInterestToggle(interest.value)}
                      color={formData.interests.includes(interest.value) ? 'primary' : 'default'}
                      variant={formData.interests.includes(interest.value) ? 'filled' : 'outlined'}
                      sx={{ m: 0.5 }}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography gutterBottom>Travel Pace</Typography>
              <ToggleButtonGroup
                value={formData.pace}
                exclusive
                onChange={(e, value) => setFormData({ ...formData, pace: value })}
                fullWidth
              >
                <ToggleButton value="relaxed">
                  <Box sx={{ textAlign: 'center', py: 1 }}>
                    <Typography variant="body2">Relaxed</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Take it easy
                    </Typography>
                  </Box>
                </ToggleButton>
                <ToggleButton value="moderate">
                  <Box sx={{ textAlign: 'center', py: 1 }}>
                    <Typography variant="body2">Moderate</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Balanced pace
                    </Typography>
                  </Box>
                </ToggleButton>
                <ToggleButton value="fast">
                  <Box sx={{ textAlign: 'center', py: 1 }}>
                    <Typography variant="body2">Fast-paced</Typography>
                    <Typography variant="caption" color="text.secondary">
                      See it all
                    </Typography>
                  </Box>
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            <TextField
              fullWidth
              label="Special Requirements"
              multiline
              rows={3}
              placeholder="Any dietary restrictions, accessibility needs, or special requests..."
              value={formData.specialRequirements}
              onChange={(e) => setFormData({ ...formData, specialRequirements: e.target.value })}
            />
          </Box>
        );

      case 3:
        return (
          <AnimatePresence>
            {loading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <CircularProgress size={60} />
                  <Typography variant="h6" sx={{ mt: 3 }}>
                    AI is crafting your perfect itinerary...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Analyzing preferences and optimizing your trip
                  </Typography>
                </Box>
              </motion.div>
            ) : generatedItinerary ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Box sx={{ mt: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h5">
                      Your AI-Generated Itinerary
                    </Typography>
                    <Button
                      startIcon={<Refresh />}
                      onClick={handleGenerate}
                    >
                      Regenerate
                    </Button>
                  </Box>

                  <Card sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {formData.destination}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {generatedItinerary.summary}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Chip label={`${formData.travelers} travelers`} />
                        <Chip label={formData.budgetLevel} />
                        <Chip label={`${formData.pace} pace`} />
                      </Box>
                    </CardContent>
                  </Card>

                  {generatedItinerary.dailyItineraries.map((day, index) => (
                    <Card key={index} sx={{ mb: 2 }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Day {day.day}: {day.theme}
                        </Typography>
                        {day.activities.map((activity, idx) => (
                          <Box key={idx} sx={{ display: 'flex', alignItems: 'start', mb: 2, p: 1, borderRadius: 1, bgcolor: 'action.hover' }}>
                            <Box sx={{ minWidth: 80, fontWeight: 'bold' }}>
                              {activity.time}
                            </Box>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="subtitle2">
                                {activity.activity}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {activity.description}
                              </Typography>
                              {activity.location && (
                                <Typography variant="caption" color="text.secondary">
                                  📍 {activity.location}
                                </Typography>
                              )}
                            </Box>
                            {activity.estimatedCost && (
                              <Chip
                                size="small"
                                label={`$${activity.estimatedCost}`}
                                variant="outlined"
                              />
                            )}
                          </Box>
                        ))}
                      </CardContent>
                    </Card>
                  ))}

                  <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                    <Button
                      variant="outlined"
                      onClick={handleBack}
                    >
                      Back
                    </Button>
                    <Button
                      variant="contained"
                      onClick={handleSaveTrip}
                      startIcon={<Send />}
                    >
                      Save & Continue
                    </Button>
                  </Box>
                </Box>
              </motion.div>
            ) : null}
          </AnimatePresence>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          ✨ AI Trip Planner
        </Typography>
        <Typography variant="body1" color="text.secondary" align="center" paragraph>
          Let our AI create a personalized itinerary based on your preferences
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent(activeStep)}

        {activeStep < 3 && !loading && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>
            <Button
              variant="contained"
              onClick={activeStep === 2 ? handleGenerate : handleNext}
              disabled={activeStep === 0 && !formData.destination}
            >
              {activeStep === 2 ? 'Generate Itinerary' : 'Next'}
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default AITripPlanner;