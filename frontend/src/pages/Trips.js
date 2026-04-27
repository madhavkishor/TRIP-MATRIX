import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Typography,
  Box,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Avatar,
  AvatarGroup,
  CircularProgress
} from '@mui/material';
import {
  Search,
  FilterList,
  Add,
  FlightTakeoff,
  CalendarToday,
  LocationOn,
  People,
  MoreVert,
  Edit,
  Delete,
  Share
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTrips } from '../context/TripsContext';
import toast from 'react-hot-toast';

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

const Trips = () => {
  const navigate = useNavigate();
  const { trips = [], deleteTrip, loading } = useTrips();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterClick = (event) => {
    setFilterAnchor(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchor(null);
  };

  const handleMenuClick = (event, trip) => {
    setSelectedTrip(trip);
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedTrip(null);
  };

  const handleEdit = () => {
    if (selectedTrip) {
      navigate(`/trips/${selectedTrip._id || selectedTrip.id}`);
    }
    handleMenuClose();
  };

  const handleDelete = async () => {
    if (selectedTrip) {
      await deleteTrip(selectedTrip._id || selectedTrip.id);
    }
    handleMenuClose();
  };

  const handleShare = () => {
    if (selectedTrip) {
      const tripId = selectedTrip._id || selectedTrip.id;
      navigator.clipboard.writeText(`${window.location.origin}/trips/${tripId}`);
      toast.success('Trip link copied to clipboard');
    }
    handleMenuClose();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'success';
      case 'planning': return 'warning';
      case 'completed': return 'info';
      default: return 'default';
    }
  };

  // Ensure trips is an array before filtering
  const tripsArray = Array.isArray(trips) ? trips : [];
  
  const filteredTrips = tripsArray.filter(trip =>
    trip?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip?.destination?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Safe function to render member avatars
  const renderMemberAvatars = (memberCount) => {
    const count = Math.min(memberCount || 1, 4);
    const avatars = [];
    for (let i = 0; i < count; i++) {
      avatars.push(<Avatar key={i} sx={{ width: 30, height: 30 }} />);
    }
    return avatars;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={600} gutterBottom>
            My Trips
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and organize all your travel plans
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/trips/create')}
        >
          New Trip
        </Button>
      </Box>

      <Box mb={4}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search trips..."
              value={searchTerm}
              onChange={handleSearch}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box display="flex" justifyContent="flex-end">
              <Button
                startIcon={<FilterList />}
                onClick={handleFilterClick}
                variant="outlined"
              >
                Filter
              </Button>
              <Menu
                anchorEl={filterAnchor}
                open={Boolean(filterAnchor)}
                onClose={handleFilterClose}
              >
                <MenuItem onClick={handleFilterClose}>All Trips</MenuItem>
                <MenuItem onClick={handleFilterClose}>Upcoming</MenuItem>
                <MenuItem onClick={handleFilterClose}>Planning</MenuItem>
                <MenuItem onClick={handleFilterClose}>Completed</MenuItem>
              </Menu>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {filteredTrips.length === 0 ? (
        <Box textAlign="center" py={8}>
          <FlightTakeoff sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No trips found
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {searchTerm ? 'Try a different search term' : 'Create your first trip to get started'}
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/trips/create')}
          >
            Create Trip
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredTrips.map((trip) => {
            const tripId = trip._id || trip.id;
            const memberCount = parseInt(trip.members) || 1;
            
            return (
              <Grid item xs={12} sm={6} md={4} key={tripId}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardMedia
                    component="img"
                    height="160"
                    image={trip.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=500'}
                    alt={trip.title}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                      <Box>
                        <Typography variant="h6" fontWeight={600} gutterBottom>
                          {trip.title}
                        </Typography>
                        <Box display="flex" alignItems="center" mb={1}>
                          <LocationOn fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {trip.destination}
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleMenuClick(e, trip)}>
                        <MoreVert />
                      </IconButton>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      {trip.description || 'No description available'}
                    </Typography>
                    
                    {/* FIXED: Formatted dates */}
                    <Box display="flex" alignItems="center" mb={2}>
                      <CalendarToday fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Chip
                        label={trip.status || 'upcoming'}
                        size="small"
                        color={getStatusColor(trip.status)}
                      />
                      <Typography variant="body2" fontWeight={600}>
                        ${trip.budget || 0}
                      </Typography>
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
                  <CardActions>
                    <Button
                      size="small"
                      startIcon={<People />}
                      onClick={() => navigate(`/trips/${tripId}`)}
                      fullWidth
                    >
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <Edit fontSize="small" sx={{ mr: 2 }} />
          Edit Trip
        </MenuItem>
        <MenuItem onClick={handleShare}>
          <Share fontSize="small" sx={{ mr: 2 }} />
          Share
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 2 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Trips;