import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  Typography,
  Box,
  TextField,
  Button,
  Divider,
  IconButton,
  Chip,
  Paper,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Edit,
  Save,
  CameraAlt,
  LocationOn,
  CalendarToday,
  Phone,
  Email,
  Person,
  Logout,
  CheckCircle
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripsContext';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, logout, updateUserProfile } = useAuth();
  const { trips } = useTrips();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    bio: '',
    joinedDate: '',
    travelStyle: []
  });

  const [stats, setStats] = useState({
    trips: 0,
    countries: 0,
    daysTraveled: 0,
    photos: 0
  });

  useEffect(() => {
    if (!apiService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    if (user) {
      loadProfileFromAPI();
    } else {
      setLoading(false);
    }
  }, [user, navigate]);

  useEffect(() => {
    if (trips) {
      calculateStats();
    }
  }, [trips]);

  const loadProfileFromAPI = async () => {
    setLoading(true);
    try {
      console.log('Loading profile from API...');
      const response = await apiService.auth.getProfile();
      
      if (response.data.success) {
        const userData = response.data.user;
        
        setProfileData({
          fullName: userData.fullName || '',
          email: userData.email || '',
          phone: userData.phone || '',
          location: userData.location || '',
          bio: userData.bio || '',
          joinedDate: userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
          travelStyle: userData.travelStyle || []
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else if (user) {
        setProfileData({
          fullName: user.fullName || '',
          email: user.email || '',
          phone: user.phone || '',
          location: user.location || '',
          bio: user.bio || '',
          joinedDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
          travelStyle: user.travelStyle || []
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    if (!trips || trips.length === 0) {
      setStats({
        trips: 0,
        countries: 0,
        daysTraveled: 0,
        photos: 0
      });
      return;
    }

    const countriesSet = new Set();
    let totalDays = 0;
    
    trips.forEach(trip => {
      if (trip.destination) {
        const country = trip.destination.split(',').pop().trim();
        countriesSet.add(country);
      }
      totalDays += parseInt(trip.days) || 0;
    });

    setStats({
      trips: trips.length,
      countries: countriesSet.size,
      daysTraveled: totalDays,
      photos: trips.length * 3
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTravelStyleToggle = (style) => {
    setProfileData(prev => ({
      ...prev,
      travelStyle: prev.travelStyle.includes(style)
        ? prev.travelStyle.filter(s => s !== style)
        : [...prev.travelStyle, style]
    }));
  };

  const handleSave = async () => {
    if (!apiService.isAuthenticated()) {
      toast.error('Please login to save changes');
      navigate('/login');
      return;
    }

    setSaving(true);
    
    try {
      const updateData = {
        fullName: profileData.fullName,
        phone: profileData.phone,
        location: profileData.location,
        bio: profileData.bio,
        travelStyle: profileData.travelStyle
      };

      const response = await apiService.auth.updateProfile(updateData);
      
      if (response.data.success) {
        await updateUserProfile(updateData);
        setIsEditing(false);
        toast.success('Profile updated successfully!');
      }
      
    } catch (error) {
      console.error('Save error:', error);
      
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else {
        toast.error('Failed to save profile. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    loadProfileFromAPI();
    setIsEditing(false);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, margin: '0 auto', p: 3 }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Profile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your personal information and preferences
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center">
                <Box position="relative">
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      mb: 2,
                      fontSize: '3rem',
                      bgcolor: 'primary.main'
                    }}
                  >
                    {profileData.fullName ? profileData.fullName.charAt(0).toUpperCase() : 'U'}
                  </Avatar>
                  <IconButton
                    sx={{
                      position: 'absolute',
                      bottom: 8,
                      right: 8,
                      bgcolor: 'background.paper',
                      '&:hover': { bgcolor: 'background.paper' }
                    }}
                    onClick={() => toast.success('Avatar upload coming soon!')}
                  >
                    <CameraAlt />
                  </IconButton>
                </Box>
                
                <Typography variant="h5" fontWeight={600} gutterBottom>
                  {profileData.fullName || 'User'}
                </Typography>
                
                <Box display="flex" alignItems="center" mb={1}>
                  <Email fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profileData.email}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={1}>
                  <Phone fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profileData.phone || 'Not provided'}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={3}>
                  <LocationOn fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profileData.location || 'Not provided'}
                  </Typography>
                </Box>
                
                <Button
                  variant="contained"
                  startIcon={isEditing ? (saving ? <CircularProgress size={20} /> : <Save />) : <Edit />}
                  onClick={isEditing ? handleSave : () => setIsEditing(true)}
                  fullWidth
                  disabled={saving}
                >
                  {isEditing ? (saving ? 'Saving...' : 'Save Changes') : 'Edit Profile'}
                </Button>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardHeader title="Travel Statistics" />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={700} color="primary">
                      {stats.trips}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Trips
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={700} color="primary">
                      {stats.countries}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Countries
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={700} color="primary">
                      {stats.daysTraveled}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Days Traveled
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={700} color="primary">
                      {stats.photos}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Photos
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader
              title="Personal Information"
              action={
                <Button
                  startIcon={<Logout />}
                  onClick={logout}
                  color="error"
                  variant="outlined"
                >
                  Logout
                </Button>
              }
            />
            <CardContent>
              {isEditing && (
                <Alert severity="info" sx={{ mb: 3 }}>
                  You are in edit mode. Changes will be saved to your profile.
                </Alert>
              )}
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="fullName"
                    value={profileData.fullName}
                    onChange={handleInputChange}
                    disabled={!isEditing || saving}
                    InputProps={{
                      startAdornment: <Person sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    value={profileData.email}
                    disabled={true}
                    InputProps={{
                      startAdornment: <Email sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing || saving}
                    placeholder="+1 (555) 123-4567"
                    InputProps={{
                      startAdornment: <Phone sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Location"
                    name="location"
                    value={profileData.location}
                    onChange={handleInputChange}
                    disabled={!isEditing || saving}
                    placeholder="New York, USA"
                    InputProps={{
                      startAdornment: <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Bio"
                    name="bio"
                    value={profileData.bio}
                    onChange={handleInputChange}
                    disabled={!isEditing || saving}
                    multiline
                    rows={4}
                    placeholder="Tell us about yourself..."
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" gutterBottom>
                Travel Preferences
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Select your travel styles (click to toggle)
              </Typography>
              <Box mb={3}>
                {['Adventure', 'Cultural', 'Food', 'Luxury', 'Budget', 'Family', 'Solo', 'Beach', 'Mountain'].map((style) => (
                  <Chip
                    key={style}
                    label={style}
                    onClick={() => isEditing && handleTravelStyleToggle(style)}
                    onDelete={isEditing && profileData.travelStyle.includes(style) ? () => handleTravelStyleToggle(style) : null}
                    deleteIcon={<CheckCircle />}
                    color={profileData.travelStyle.includes(style) ? "primary" : "default"}
                    variant={profileData.travelStyle.includes(style) ? "filled" : "outlined"}
                    sx={{ mr: 1, mb: 1, cursor: isEditing ? 'pointer' : 'default' }}
                    disabled={!isEditing || saving}
                  />
                ))}
              </Box>

              <Typography variant="h6" gutterBottom>
                Account Information
              </Typography>
              <Box display="flex" alignItems="center" mb={1}>
                <CalendarToday fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  Member since: {profileData.joinedDate}
                </Typography>
              </Box>
              
              {isEditing && (
                <Box mt={3} display="flex" gap={2}>
                  <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={saving}
                    startIcon={saving ? <CircularProgress size={20} /> : <Save />}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;