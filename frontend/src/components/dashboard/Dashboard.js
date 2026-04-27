import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Paper,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  CardActions,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  FlightTakeoff,
  Hotel,
  Restaurant,
  Attractions,
} from '@mui/icons-material';
import { format, differenceInDays } from 'date-fns';
import { tripService } from '../../services/api';

const Dashboard = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const response = await tripService.getTrips();
      setTrips(response.data.trips || []);
      setError('');
    } catch (err) {
      console.error('Error fetching trips:', err);
      setError('Failed to load trips');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrip = () => {
    navigate('/trips/new');
  };

  const handleViewTrip = (id) => {
    navigate(`/trips/${id}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ongoing': return 'success';
      case 'completed': return 'default';
      case 'cancelled': return 'error';
      default: return 'primary';
    }
  };

  const getTravelTypeIcon = (type) => {
    switch (type) {
      case 'business': return <FlightTakeoff />;
      case 'leisure': return <Attractions />;
      case 'adventure': return <Hotel />;
      default: return <Restaurant />;
    }
  };

  const calculateDays = (startDate, endDate) => {
    return differenceInDays(new Date(endDate), new Date(startDate)) + 1;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          My Trips
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateTrip}
          sx={{ py: 1.5 }}
        >
          New Trip
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {trips.length === 0 ? (
        <Paper
          sx={{
            p: 8,
            textAlign: 'center',
            backgroundColor: 'background.default',
          }}
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No trips yet
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Start planning your next adventure!
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateTrip}
            size="large"
          >
            Create Your First Trip
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {trips.map((trip) => (
            <Grid item xs={12} sm={6} md={4} key={trip.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                    cursor: 'pointer',
                  },
                }}
                onClick={() => handleViewTrip(trip.id)}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" component="h2" gutterBottom>
                        {trip.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {trip.destination}
                      </Typography>
                    </Box>
                    <Chip
                      icon={getTravelTypeIcon(trip.travel_type)}
                      label={trip.travel_type}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Box>

                  <Typography variant="body2" paragraph>
                    {format(new Date(trip.start_date), 'MMM dd')} - {format(new Date(trip.end_date), 'MMM dd, yyyy')}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    <Chip
                      label={`${calculateDays(trip.start_date, trip.end_date)} days`}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={trip.status}
                      size="small"
                      color={getStatusColor(trip.status)}
                    />
                    {trip.itinerary_count > 0 && (
                      <Chip
                        label={`${trip.itinerary_count} activities`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>

                  {trip.budget && (
                    <Typography variant="body2" color="text.secondary">
                      Budget: ${parseFloat(trip.budget).toLocaleString()}
                    </Typography>
                  )}

                  {trip.total_expenses > 0 && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Spent: ${parseFloat(trip.total_expenses).toLocaleString()}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
                <CardActions>
                  <Button size="small" onClick={() => handleViewTrip(trip.id)}>
                    View Details
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Stats */}
      {trips.length > 0 && (
        <Paper sx={{ p: 3, mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Travel Stats
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {trips.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Trips
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {trips.filter(t => t.status === 'completed').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Completed
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {trips.filter(t => t.status === 'planning').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Planning
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {trips.filter(t => t.status === 'ongoing').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Ongoing
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}
    </Box>
  );
};

export default Dashboard;