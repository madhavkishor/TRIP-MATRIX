import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Chip,
  Button,
  Tabs,
  Tab,
  Divider,
  IconButton,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  Edit,
  Delete,
  ArrowBack,
  Place,
  CalendarToday,
  AttachMoney,
  FlightTakeoff,
  Hotel,
  Restaurant,
  DirectionsCar,
  MoreVert,
} from '@mui/icons-material';
import { format, differenceInDays } from 'date-fns';
import { tripService } from '../../services/api';

const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchTripDetails();
  }, [id]);

  const fetchTripDetails = async () => {
    try {
      setLoading(true);
      const response = await tripService.getTrip(id);
      setTrip(response.data.trip);
      setItinerary(response.data.itinerary || []);
      setExpenses(response.data.expenses || []);
      setStats(response.data.stats || {});
      setError('');
    } catch (err) {
      console.error('Error fetching trip:', err);
      setError('Failed to load trip details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      try {
        await tripService.deleteTrip(id);
        navigate('/');
      } catch (err) {
        console.error('Error deleting trip:', err);
        setError('Failed to delete trip');
      }
    }
  };

  const handleEdit = () => {
    // Navigate to edit page or open edit modal
    alert('Edit functionality coming soon!');
  };

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'EEE, MMM dd, yyyy');
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'flight': return <FlightTakeoff />;
      case 'hotel': return <Hotel />;
      case 'food': return <Restaurant />;
      case 'transport': return <DirectionsCar />;
      default: return <MoreVert />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planning': return 'default';
      case 'ongoing': return 'success';
      case 'completed': return 'primary';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !trip) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Trip not found'}
        </Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/')}>
          Back to Dashboard
        </Button>
      </Container>
    );
  }

  const daysCount = differenceInDays(new Date(trip.end_date), new Date(trip.start_date)) + 1;

  return (
    <Container maxWidth="lg" sx={{ mt: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/')} sx={{ mb: 1 }}>
            Back
          </Button>
          <Typography variant="h4" component="h1">
            {trip.title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {trip.destination}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={handleEdit} color="primary">
            <Edit />
          </IconButton>
          <IconButton onClick={handleDelete} color="error">
            <Delete />
          </IconButton>
        </Box>
      </Box>

      {/* Trip Info */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
              <Chip
                icon={<CalendarToday />}
                label={`${formatDate(trip.start_date)} - ${formatDate(trip.end_date)}`}
                variant="outlined"
              />
              <Chip
                label={`${daysCount} days`}
                variant="outlined"
              />
              <Chip
                label={trip.travel_type}
                color="primary"
                variant="outlined"
              />
              <Chip
                label={trip.status}
                color={getStatusColor(trip.status)}
              />
            </Box>
            
            {trip.notes && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Notes:
                </Typography>
                <Typography variant="body2">
                  {trip.notes}
                </Typography>
              </Box>
            )}
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Budget & Expenses
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Budget:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    ${trip.budget ? parseFloat(trip.budget).toLocaleString() : '0'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Spent:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    ${parseFloat(trip.total_expenses || 0).toLocaleString()}
                  </Typography>
                </Box>
                {trip.budget && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Remaining:</Typography>
                    <Typography variant="body2" fontWeight="bold" color={
                      trip.budget - (trip.total_expenses || 0) < 0 ? 'error.main' : 'success.main'
                    }>
                      ${(trip.budget - (trip.total_expenses || 0)).toLocaleString()}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Overview" />
          <Tab label={`Itinerary (${stats.itinerary_count || 0})`} />
          <Tab label={`Expenses (${expenses.length})`} />
          <Tab label="Documents" />
        </Tabs>
        
        <Divider />
        
        <Box sx={{ p: 3 }}>
          {activeTab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Quick Stats
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="Trip Duration"
                      secondary={`${daysCount} days`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Activities Planned"
                      secondary={stats.itinerary_count || 0}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Total Expenses"
                      secondary={`$${parseFloat(trip.total_expenses || 0).toLocaleString()}`}
                    />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Recent Activities
                </Typography>
                {itinerary.length > 0 ? (
                  <List>
                    {itinerary.slice(0, 3).map((item) => (
                      <ListItem key={item.id}>
                        <ListItemIcon>
                          {getCategoryIcon(item.category)}
                        </ListItemIcon>
                        <ListItemText
                          primary={item.activity}
                          secondary={`Day ${item.day_number} • ${item.time_slot || 'All day'}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No activities planned yet.
                  </Typography>
                )}
              </Grid>
            </Grid>
          )}

          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">
                  Trip Itinerary
                </Typography>
                <Button variant="outlined" size="small">
                  Add Activity
                </Button>
              </Box>
              
              {itinerary.length > 0 ? (
                Array.from({ length: daysCount }, (_, i) => i + 1).map((day) => {
                  const dayActivities = itinerary.filter(item => item.day_number === day);
                  return (
                    <Paper key={day} sx={{ p: 2, mb: 2 }}>
                      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                        Day {day}
                      </Typography>
                      {dayActivities.length > 0 ? (
                        <List>
                          {dayActivities.map((item) => (
                            <ListItem key={item.id}>
                              <ListItemIcon>
                                {getCategoryIcon(item.category)}
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body1">
                                      {item.activity}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                      {item.time_slot}
                                    </Typography>
                                  </Box>
                                }
                                secondary={
                                  <Box>
                                    {item.location && (
                                      <Typography variant="body2" color="text.secondary">
                                        {item.location}
                                      </Typography>
                                    )}
                                    {item.notes && (
                                      <Typography variant="body2" color="text.secondary">
                                        {item.notes}
                                      </Typography>
                                    )}
                                  </Box>
                                }
                              />
                            </ListItem>
                          ))}
                        </List>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No activities planned for this day.
                        </Typography>
                      )}
                    </Paper>
                  );
                })
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    No itinerary items yet
                  </Typography>
                  <Button variant="contained">
                    Plan Your First Activity
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {activeTab === 2 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">
                  Expenses
                </Typography>
                <Button variant="outlined" size="small">
                  Add Expense
                </Button>
              </Box>
              
              {expenses.length > 0 ? (
                <List>
                  {expenses.map((expense) => (
                    <ListItem key={expense.id}>
                      <ListItemIcon>
                        {getCategoryIcon(expense.category)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body1">
                              {expense.description || expense.category}
                            </Typography>
                            <Typography variant="body1" fontWeight="bold">
                              ${parseFloat(expense.amount).toLocaleString()} {expense.currency}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" color="text.secondary">
                              {format(new Date(expense.date), 'MMM dd, yyyy')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {expense.paid_by_name ? `Paid by: ${expense.paid_by_name}` : ''}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    No expenses recorded yet
                  </Typography>
                  <Button variant="contained">
                    Add Your First Expense
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {activeTab === 3 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                Documents feature coming soon!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Upload travel documents, tickets, and reservations.
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default TripDetail;