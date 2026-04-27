import React, { useState, useEffect, useCallback } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  LinearProgress,
  Chip,
  Avatar,
  AvatarGroup,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Alert,
  Snackbar,
  CircularProgress,
  Container
} from '@mui/material';
import {
  FlightTakeoff,
  People,
  Wallet,
  CalendarToday,
  LocationOn,
  SmartToy,
  MoreVert,
  ArrowForward,
  Flight,
  Hotel,
  Restaurant,
  DirectionsCar,
  WbSunny,
  AttachMoney,
  Info,
  Map,
  Event,
  LocalActivity,
  DirectionsBus,
  Language,
  ListAlt,
  AddCircleOutline,
  TrendingUp,
  TrendingDown,
  Star,
  AccessTime,
  BeachAccess,
  Mountain,
  Explore
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripsContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

// Helper function to format dates
const formatDate = (dateString) => {
  if (!dateString) return 'Not set';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Helper function to render member avatars safely
const renderMemberAvatars = (memberCount) => {
  const count = Math.min(memberCount || 1, 4);
  const avatars = [];
  for (let i = 0; i < count; i++) {
    avatars.push(<Avatar key={i} sx={{ width: 30, height: 30, bgcolor: 'rgba(233, 69, 96, 0.2)' }} />);
  }
  return avatars;
};

const Dashboard = () => {
  const { user } = useAuth();
  const { trips, stats, upcomingTrips, getUserStats } = useTrips();
  const navigate = useNavigate();
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const isNewUser = !trips || trips.length === 0;

  // Load user-specific activities from localStorage
  useEffect(() => {
    if (user) {
      loadUserActivities();
    } else {
      setRecentActivities([]);
      setLoading(false);
    }
  }, [user, trips]);

  const loadUserActivities = () => {
    setLoading(true);
    try {
      const userId = user?.id;
      if (!userId) {
        setRecentActivities([]);
        setLoading(false);
        return;
      }

      const storageKey = `activities_${userId}`;
      const savedActivities = localStorage.getItem(storageKey);
      
      if (savedActivities) {
        setRecentActivities(JSON.parse(savedActivities));
      } else {
        const activities = generateActivitiesFromTrips();
        setRecentActivities(activities);
        localStorage.setItem(storageKey, JSON.stringify(activities));
      }
    } catch (error) {
      console.error('Error loading activities:', error);
      setRecentActivities([]);
    } finally {
      setLoading(false);
    }
  };

  // Save activities to localStorage whenever they change
  useEffect(() => {
    if (user && recentActivities.length > 0) {
      const storageKey = `activities_${user.id}`;
      localStorage.setItem(storageKey, JSON.stringify(recentActivities));
    }
  }, [recentActivities, user]);

  const generateActivitiesFromTrips = useCallback(() => {
    if (!trips || trips.length === 0) return [];
    
    const activities = [];
    const now = new Date();
    const tripsArray = Array.isArray(trips) ? trips : [];
    
    tripsArray.slice(0, 4).forEach((trip, index) => {
      activities.push({
        id: `act-${Date.now()}-${index}`,
        action: 'Created trip',
        title: trip.title,
        time: index === 0 ? '2 hours ago' : index === 1 ? '1 day ago' : index === 2 ? '3 days ago' : '1 week ago',
        icon: 'flight'
      });
    });

    return activities;
  }, [trips]);

  const renderActivityIcon = (iconType) => {
    switch (iconType) {
      case 'flight': return <FlightTakeoff sx={{ color: '#e94560' }} />;
      case 'wallet': return <Wallet sx={{ color: '#f5a623' }} />;
      case 'people': return <People sx={{ color: '#8b5cf6' }} />;
      default: return <SmartToy sx={{ color: '#10b981' }} />;
    }
  };

  const handleTripClick = (tripId) => {
    navigate(`/trips/${tripId}`);
  };

  const handleViewAllTrips = () => {
    navigate('/trips');
  };

  const handleCreateFirstTrip = () => {
    navigate('/trips/create');
  };

  const userStats = getUserStats ? getUserStats() : stats || {
    totalTrips: 0,
    upcomingTrips: 0,
    totalSpent: 0,
    tripMates: 0
  };

  const displayTrips = (upcomingTrips && Array.isArray(upcomingTrips)) ? upcomingTrips.slice(0, 3) : [];
  const getMemberCount = (trip) => {
    const count = parseInt(trip.members) || 1;
    return isNaN(count) ? 1 : count;
  };

  // Stats cards data
  const statCards = [
    { 
      title: 'Total Trips', 
      value: userStats?.totalTrips || 0, 
      icon: <FlightTakeoff />, 
      gradient: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)',
      delay: 0
    },
    { 
      title: 'Upcoming', 
      value: userStats?.upcomingTrips || 0, 
      icon: <CalendarToday />, 
      gradient: 'linear-gradient(135deg, #f5a623 0%, #ffbc4a 100%)',
      delay: 0.1
    },
    { 
      title: 'Total Spent', 
      value: `$${userStats?.totalSpent || 0}`, 
      icon: <Wallet />, 
      gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
      delay: 0.2
    },
    { 
      title: 'Trip Mates', 
      value: userStats?.tripMates || 0, 
      icon: <People />, 
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
      delay: 0.3
    }
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress sx={{ color: '#e94560' }} />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Animated Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Paper
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, rgba(233, 69, 96, 0.15) 0%, rgba(245, 166, 35, 0.1) 100%)',
            border: '1px solid rgba(233, 69, 96, 0.2)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Welcome back, <span className="gradient-text">{user?.fullName?.split(' ')[0] || 'Traveler'}!</span>
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 500 }}>
              {isNewUser 
                ? "Ready to start your adventure? Let's plan your first trip!" 
                : "Here's what's happening with your travels. Ready for your next adventure?"}
            </Typography>
          </Box>
          
          {/* Decorative elements */}
          <Box
            sx={{
              position: 'absolute',
              top: -50,
              right: -30,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(233, 69, 96, 0.2) 0%, transparent 70%)',
              pointerEvents: 'none'
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -40,
              left: -40,
              width: 150,
              height: 150,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245, 166, 35, 0.15) 0%, transparent 70%)',
              pointerEvents: 'none'
            }}
          />
        </Paper>
      </motion.div>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: card.delay, duration: 0.5 }}
            >
              <Card
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  background: card.gradient,
                  color: 'white',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)'
                  }
                }}
                onClick={handleViewAllTrips}
              >
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                        {card.title}
                      </Typography>
                      <Typography variant="h3" fontWeight={700}>
                        {card.value}
                      </Typography>
                    </Box>
                    <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: 56, height: 56 }}>
                      {React.cloneElement(card.icon, { sx: { fontSize: 30, color: 'white' } })}
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Upcoming Trips Section */}
      <Box sx={{ mb: 5 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5" fontWeight={700}>
            ✈️ Upcoming Adventures
          </Typography>
          {!isNewUser && (
            <Button
              endIcon={<ArrowForward />}
              onClick={handleViewAllTrips}
              sx={{ color: '#e94560', '&:hover': { color: '#ff6b6b' } }}
            >
              View All
            </Button>
          )}
        </Box>

        {isNewUser ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Paper
              sx={{
                p: 6,
                textAlign: 'center',
                borderRadius: 4,
                background: 'linear-gradient(135deg, rgba(233, 69, 96, 0.1) 0%, rgba(245, 166, 35, 0.05) 100%)',
                border: '1px dashed rgba(233, 69, 96, 0.3)'
              }}
            >
              <Explore sx={{ fontSize: 80, color: '#e94560', mb: 2, opacity: 0.7 }} />
              <Typography variant="h5" fontWeight={600} gutterBottom>
                Your journey starts here
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, maxWidth: 400, mx: 'auto' }}>
                No trips planned yet? Create your first adventure and start exploring!
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={handleCreateFirstTrip}
                startIcon={<Flight />}
                sx={{
                  background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #d43f57 0%, #e55a5a 100%)'
                  }
                }}
              >
                Plan Your First Trip
              </Button>
            </Paper>
          </motion.div>
        ) : displayTrips.length === 0 ? (
          <Box textAlign="center" py={4}>
            <FlightTakeoff sx={{ fontSize: 60, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" gutterBottom sx={{ color: 'text.secondary' }}>
              No upcoming trips
            </Typography>
            <Button variant="contained" onClick={() => navigate('/trips/create')} startIcon={<Flight />}>
              Create New Trip
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {displayTrips.map((trip, idx) => {
              const memberCount = getMemberCount(trip);
              return (
                <Grid item xs={12} md={6} lg={4} key={trip._id || trip.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1, duration: 0.5 }}
                  >
                    <Card
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
                        }
                      }}
                      onClick={() => handleTripClick(trip._id || trip.id)}
                    >
                      {/* Trip Image Banner */}
                      <Box
                        sx={{
                          height: 160,
                          backgroundImage: `url(${trip.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800'})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          position: 'relative',
                          borderRadius: '24px 24px 0 0'
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            bgcolor: 'rgba(0, 0, 0, 0.6)',
                            backdropFilter: 'blur(10px)',
                            borderRadius: 2,
                            px: 1.5,
                            py: 0.5
                          }}
                        >
                          <Chip
                            label={trip.status || 'upcoming'}
                            size="small"
                            sx={{
                              bgcolor: '#10b981',
                              color: 'white',
                              fontWeight: 600,
                              '& .MuiChip-label': { px: 1 }
                            }}
                          />
                        </Box>
                      </Box>

                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom>
                          {trip.title}
                        </Typography>

                        <Box display="flex" alignItems="center" mb={1.5}>
                          <LocationOn fontSize="small" sx={{ mr: 1, color: '#e94560' }} />
                          <Typography variant="body2" color="text.secondary">
                            {trip.destination}
                          </Typography>
                        </Box>

                        <Box display="flex" alignItems="center" mb={2}>
                          <CalendarToday fontSize="small" sx={{ mr: 1, color: '#f5a623' }} />
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                          </Typography>
                        </Box>

                        {/* Budget Progress */}
                        <Box sx={{ mb: 2 }}>
                          <Box display="flex" justifyContent="space-between" mb={0.5}>
                            <Typography variant="caption" color="text.secondary">Budget Progress</Typography>
                            <Typography variant="caption" fontWeight={600} color="#e94560">
                              {trip.progress || 0}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={trip.progress || 0}
                            sx={{
                              height: 6,
                              borderRadius: 3,
                              bgcolor: 'rgba(233, 69, 96, 0.2)',
                              '& .MuiLinearProgress-bar': {
                                borderRadius: 3,
                                background: 'linear-gradient(90deg, #e94560 0%, #ff6b6b 100%)'
                              }
                            }}
                          />
                          <Box display="flex" justifyContent="space-between" mt={0.5}>
                            <Typography variant="caption" color="text.secondary">
                              ${trip.budget || 0}
                            </Typography>
                          </Box>
                        </Box>

                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <AvatarGroup max={4}>
                            {renderMemberAvatars(memberCount)}
                          </AvatarGroup>
                          <Typography variant="caption" color="text.secondary">
                            {memberCount} member{memberCount !== 1 ? 's' : ''}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>

      {/* Recent Activity */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 4, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                📋 Recent Activity
              </Typography>

              {isNewUser ? (
                <Box textAlign="center" py={4}>
                  <SmartToy sx={{ fontSize: 60, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
                  <Typography variant="body1" color="text.secondary">
                    Your activity will appear here once you start planning trips
                  </Typography>
                </Box>
              ) : recentActivities.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Typography variant="body1" color="text.secondary">No recent activity</Typography>
                </Box>
              ) : (
                <List>
                  {recentActivities.map((activity) => (
                    <React.Fragment key={activity.id}>
                      <ListItem sx={{ py: 2, '&:hover': { bgcolor: 'action.hover', borderRadius: 2, cursor: 'pointer' } }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'rgba(233, 69, 96, 0.1)' }}>
                            {renderActivityIcon(activity.icon)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={<Typography variant="body2" fontWeight={500}>{activity.action}: {activity.title}</Typography>}
                          secondary={<Typography variant="caption" color="text.secondary">{activity.time}</Typography>}
                        />
                        <IconButton size="small"><MoreVert /></IconButton>
                      </ListItem>
                      <Divider variant="inset" component="li" />
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                ⚡ Quick Actions
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => navigate('/trips/create')}
                    sx={{
                      py: 2,
                      background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)',
                      '&:hover': { background: 'linear-gradient(135deg, #d43f57 0%, #e55a5a 100%)' }
                    }}
                  >
                    New Trip
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => navigate('/ai-planner')}
                    sx={{
                      py: 2,
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
                      '&:hover': { background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)' }
                    }}
                  >
                    AI Planner
                  </Button>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Travel Tools
              </Typography>
              <Grid container spacing={1}>
                {[
                  { icon: <Hotel />, label: 'Hotels', action: () => window.open('https://www.booking.com', '_blank') },
                  { icon: <FlightTakeoff />, label: 'Flights', action: () => window.open('https://www.google.com/travel/flights', '_blank') },
                  { icon: <DirectionsCar />, label: 'Cars', action: () => window.open('https://www.rentalcars.com', '_blank') },
                  { icon: <Restaurant />, label: 'Food', action: () => window.open('https://www.google.com/maps/search/restaurants', '_blank') },
                  { icon: <WbSunny />, label: 'Weather', action: () => window.open('https://www.weather.com', '_blank') },
                  { icon: <AttachMoney />, label: 'Currency', action: () => window.open('https://www.xe.com', '_blank') }
                ].map((tool, idx) => (
                  <Grid item xs={4} key={idx}>
                    <Button
                      fullWidth
                      variant="outlined"
                      size="small"
                      onClick={tool.action}
                      sx={{
                        py: 1.5,
                        flexDirection: 'column',
                        borderColor: 'rgba(233, 69, 96, 0.3)',
                        color: '#e94560',
                        '&:hover': { borderColor: '#e94560', bgcolor: 'rgba(233, 69, 96, 0.05)' }
                      }}
                    >
                      {tool.icon}
                      <Typography variant="caption" sx={{ mt: 0.5 }}>{tool.label}</Typography>
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Dashboard;