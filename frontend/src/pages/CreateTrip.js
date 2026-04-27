import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack,
  Save,
  FlightTakeoff,
  LocationOn,
  CalendarToday,
  AttachMoney,
  Description,
  CheckCircle
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTrips } from '../context/TripsContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CreateTrip = () => {
  const navigate = useNavigate();
  const { createTrip } = useTrips();
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [tripData, setTripData] = useState({
    title: '',
    destination: '',
    description: '',
    startDate: '',
    endDate: '',
    budget: '',
    category: '',
    privacy: 'private',
    members: 1,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=500'
  });

  const steps = ['Basic Info', 'Dates & Budget', 'Review'];

  const categories = [
    { value: 'beach', label: 'Beach Vacation' },
    { value: 'mountain', label: 'Mountain Adventure' },
    { value: 'city', label: 'City Exploration' },
    { value: 'cultural', label: 'Cultural Experience' },
    { value: 'adventure', label: 'Adventure Trip' },
    { value: 'relaxation', label: 'Relaxation' },
    { value: 'business', label: 'Business Trip' },
    { value: 'family', label: 'Family Vacation' }
  ];

  const handleNext = () => {
    // Validate current step
    if (activeStep === 0) {
      if (!tripData.title) {
        setError('Trip title is required');
        return;
      }
      if (!tripData.destination) {
        setError('Destination is required');
        return;
      }
      if (!tripData.category) {
        setError('Please select a category');
        return;
      }
    } else if (activeStep === 1) {
      if (!tripData.startDate) {
        setError('Start date is required');
        return;
      }
      if (!tripData.endDate) {
        setError('End date is required');
        return;
      }
      if (new Date(tripData.endDate) < new Date(tripData.startDate)) {
        setError('End date cannot be before start date');
        return;
      }
      if (!tripData.budget || tripData.budget <= 0) {
        setError('Please enter a valid budget');
        return;
      }
    }
    
    setError('');
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
    setError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTripData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const calculateDays = () => {
    if (tripData.startDate && tripData.endDate) {
      const start = new Date(tripData.startDate);
      const end = new Date(tripData.endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays + 1; // +1 to include both start and end days
    }
    return 0;
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Please login to create a trip');
      navigate('/login');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Calculate days
      const days = calculateDays();
      
      // Prepare trip data
      const newTrip = {
        title: tripData.title,
        destination: tripData.destination,
        description: tripData.description,
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        budget: parseFloat(tripData.budget),
        days: days,
        category: tripData.category,
        privacy: tripData.privacy,
        members: parseInt(tripData.members) || 1,
        image: tripData.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=500',
        status: 'upcoming',
        progress: 0
      };

      console.log('Creating trip:', newTrip);

      // Create trip using context (which calls API)
      const created = await createTrip(newTrip);
      
      if (created) {
        toast.success('Trip created successfully!');
        navigate('/trips');
      } else {
        setError('Failed to create trip. Please try again.');
      }
    } catch (err) {
      console.error('Error creating trip:', err);
      setError('Failed to create trip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/trips')}
          sx={{ mb: 2 }}
        >
          Back to Trips
        </Button>
        
        <Typography variant="h3" fontWeight={800} gutterBottom>
          Create New Trip
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Plan your next adventure with friends and family
        </Typography>
      </Box>

      {/* Error Message */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 4, borderRadius: 2 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {/* Stepper */}
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Form Content */}
      <Card>
        <CardContent sx={{ p: 4 }}>
          {activeStep === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Trip Title"
                  name="title"
                  value={tripData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Summer Vacation 2024"
                  helperText="Make it descriptive and exciting!"
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Destination"
                  name="destination"
                  value={tripData.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., Bali, Indonesia"
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Category"
                  name="category"
                  value={tripData.category}
                  onChange={handleInputChange}
                  required
                >
                  {categories.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={tripData.description}
                  onChange={handleInputChange}
                  multiline
                  rows={4}
                  placeholder="Tell us about your trip plans..."
                />
              </Grid>
            </Grid>
          )}

          {activeStep === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Start Date"
                  name="startDate"
                  value={tripData.startDate}
                  onChange={handleInputChange}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="End Date"
                  name="endDate"
                  value={tripData.endDate}
                  onChange={handleInputChange}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              {tripData.startDate && tripData.endDate && (
                <Grid item xs={12}>
                  <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Trip duration: <strong>{calculateDays()} days</strong>
                  </Alert>
                </Grid>
              )}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Budget ($)"
                  name="budget"
                  value={tripData.budget}
                  onChange={handleInputChange}
                  placeholder="1000"
                  InputProps={{ startAdornment: '$' }}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Number of Travelers"
                  name="members"
                  value={tripData.members}
                  onChange={handleInputChange}
                  InputProps={{ inputProps: { min: 1 } }}
                  defaultValue={1}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Privacy"
                  name="privacy"
                  value={tripData.privacy}
                  onChange={handleInputChange}
                >
                  <MenuItem value="private">Private (Only me)</MenuItem>
                  <MenuItem value="friends">Friends Only</MenuItem>
                  <MenuItem value="public">Public</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          )}

          {activeStep === 2 && (
            <Box>
              <Box textAlign="center" mb={4}>
                <CheckCircle sx={{ fontSize: 60, color: '#10b981', mb: 2 }} />
                <Typography variant="h5" fontWeight={600} gutterBottom>
                  Review Your Trip
                </Typography>
              </Box>
              
              <Paper sx={{ p: 4, mb: 4, bgcolor: '#f8fafc', borderRadius: 3 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Trip Title
                    </Typography>
                    <Typography variant="h6">{tripData.title || 'Not specified'}</Typography>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Destination
                    </Typography>
                    <Box display="flex" alignItems="center">
                      <LocationOn sx={{ mr: 1, color: '#6366f1' }} />
                      <Typography variant="body1">{tripData.destination || 'Not specified'}</Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Category
                    </Typography>
                    <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                      {tripData.category || 'Not specified'}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Dates
                    </Typography>
                    <Box display="flex" alignItems="center">
                      <CalendarToday sx={{ mr: 1, color: '#10b981' }} />
                      <Typography variant="body1">
                        {tripData.startDate || '?'} to {tripData.endDate || '?'} 
                        {tripData.startDate && tripData.endDate && ` (${calculateDays()} days)`}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Budget
                    </Typography>
                    <Box display="flex" alignItems="center">
                      <AttachMoney sx={{ mr: 1, color: '#f59e0b' }} />
                      <Typography variant="body1">${tripData.budget || '0'}</Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Description
                    </Typography>
                    <Box display="flex" alignItems="flex-start">
                      <Description sx={{ mr: 1, color: '#64748b', mt: 0.5 }} />
                      <Typography variant="body1">
                        {tripData.description || 'No description provided'}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
              
              <Typography variant="body2" color="text.secondary" textAlign="center">
                Ready to create your trip? You can edit details later.
              </Typography>
            </Box>
          )}

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0 || loading}
              variant="outlined"
              size="large"
            >
              Back
            </Button>
            
            {activeStep === steps.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <Save />}
                size="large"
                sx={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
                  }
                }}
              >
                {loading ? 'Creating...' : 'Create Trip'}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                size="large"
              >
                Next
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default CreateTrip;