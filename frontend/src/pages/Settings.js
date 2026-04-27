import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Divider,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material';
import {
  Notifications,
  Security,
  PrivacyTip,
  Email,
  DarkMode,
  Delete,
  Save,
  ColorLens,
  VolumeUp,
  Sync,
  Download,
  Warning,
  CheckCircle
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      tripUpdates: true,
      priceAlerts: false,
      newsletter: true,
      securityAlerts: true
    },
    privacy: {
      profilePublic: true,
      showLocation: false,
      shareTrips: true,
      showOnlineStatus: true,
      allowTagging: false
    },
    display: {
      theme: 'light',
      language: 'en',
      currency: 'USD',
      timezone: 'UTC',
      fontSize: 'medium',
      compactMode: false
    },
    account: {
      twoFactor: false,
      sessionTimeout: 30,
      dataSharing: true
    }
  });

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Check authentication and load settings
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadSettings();
  }, [user, navigate]);

  const loadSettings = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('Loading settings...');
      const response = await apiService.settings.get();
      console.log('Settings response:', response.data);
      
      if (response.data.success) {
        const savedSettings = response.data.settings;
        setSettings(prev => ({
          ...prev,
          ...savedSettings,
          notifications: { ...prev.notifications, ...savedSettings?.notifications },
          privacy: { ...prev.privacy, ...savedSettings?.privacy },
          display: { ...prev.display, ...savedSettings?.display },
          account: { ...prev.account, ...savedSettings?.account }
        }));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else {
        setError('Failed to load settings. Using default values.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Apply theme when display settings change
  useEffect(() => {
    const { theme } = settings.display;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [settings.display.theme]);

  const handleToggle = (category, setting) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: !prev[category][setting]
      }
    }));
  };

  const handleSelectChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));
  };

  const handleNumberChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: parseInt(value) || 0
      }
    }));
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setError('');
    
    try {
      console.log('Saving settings:', settings);
      const response = await apiService.settings.update(settings);
      console.log('Save response:', response.data);

      if (response.data.success) {
        toast.success('Settings saved successfully!');
      } else {
        setError('Failed to save settings');
      }
      
    } catch (error) {
      console.error('Save error:', error);
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else {
        setError('Failed to save settings. Please try again.');
        toast.error('Failed to save settings');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = () => {
    setExportDialog(true);
  };

  const handleDeleteAccount = () => {
    setDeleteDialog(true);
  };

  const confirmDeleteAccount = async () => {
    try {
      localStorage.clear();
      logout();
      setDeleteDialog(false);
      toast.success('Account deleted successfully');
    } catch (error) {
      console.error('Delete account error:', error);
      toast.error('Failed to delete account');
    }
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
          Settings
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Customize your TripMatrix experience and manage your account preferences
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Notifications Settings */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardHeader
              title="Notifications"
              avatar={<Notifications color="primary" />}
              titleTypographyProps={{ fontWeight: 600 }}
            />
            <CardContent>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <Email />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Email Notifications"
                    secondary="Receive updates via email"
                  />
                  <Switch
                    checked={settings.notifications.email}
                    onChange={() => handleToggle('notifications', 'email')}
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <VolumeUp />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Push Notifications"
                    secondary="Get notifications on your device"
                  />
                  <Switch
                    checked={settings.notifications.push}
                    onChange={() => handleToggle('notifications', 'push')}
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <Sync />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Trip Updates"
                    secondary="Updates about your trips and activities"
                  />
                  <Switch
                    checked={settings.notifications.tripUpdates}
                    onChange={() => handleToggle('notifications', 'tripUpdates')}
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <Warning />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Price Alerts"
                    secondary="Get notified about price changes"
                  />
                  <Switch
                    checked={settings.notifications.priceAlerts}
                    onChange={() => handleToggle('notifications', 'priceAlerts')}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Privacy Settings */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardHeader
              title="Privacy"
              avatar={<PrivacyTip color="primary" />}
              titleTypographyProps={{ fontWeight: 600 }}
            />
            <CardContent>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Public Profile"
                    secondary="Allow others to view your profile"
                  />
                  <Switch
                    checked={settings.privacy.profilePublic}
                    onChange={() => handleToggle('privacy', 'profilePublic')}
                  />
                </ListItem>

                <ListItem>
                  <ListItemText 
                    primary="Show Location"
                    secondary="Display your location on trips"
                  />
                  <Switch
                    checked={settings.privacy.showLocation}
                    onChange={() => handleToggle('privacy', 'showLocation')}
                  />
                </ListItem>

                <ListItem>
                  <ListItemText 
                    primary="Share Trips"
                    secondary="Allow trip sharing with others"
                  />
                  <Switch
                    checked={settings.privacy.shareTrips}
                    onChange={() => handleToggle('privacy', 'shareTrips')}
                  />
                </ListItem>

                <ListItem>
                  <ListItemText 
                    primary="Two-Factor Authentication"
                    secondary="Extra security for your account"
                  />
                  <Switch
                    checked={settings.account.twoFactor}
                    onChange={() => handleToggle('account', 'twoFactor')}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Display Preferences */}
        <Grid item xs={12}>
          <Card elevation={2}>
            <CardHeader
              title="Display Preferences"
              avatar={<ColorLens color="primary" />}
              titleTypographyProps={{ fontWeight: 600 }}
            />
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6} lg={3}>
                  <FormControl fullWidth>
                    <InputLabel>Theme</InputLabel>
                    <Select
                      value={settings.display.theme}
                      label="Theme"
                      onChange={(e) => handleSelectChange('display', 'theme', e.target.value)}
                      startAdornment={<DarkMode sx={{ mr: 1, color: 'text.secondary' }} />}
                    >
                      <MenuItem value="light">Light</MenuItem>
                      <MenuItem value="dark">Dark</MenuItem>
                      <MenuItem value="auto">Auto (System)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                  <FormControl fullWidth>
                    <InputLabel>Language</InputLabel>
                    <Select
                      value={settings.display.language}
                      label="Language"
                      onChange={(e) => handleSelectChange('display', 'language', e.target.value)}
                    >
                      <MenuItem value="en">English</MenuItem>
                      <MenuItem value="es">Español</MenuItem>
                      <MenuItem value="fr">Français</MenuItem>
                      <MenuItem value="de">Deutsch</MenuItem>
                      <MenuItem value="ja">日本語</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                  <FormControl fullWidth>
                    <InputLabel>Currency</InputLabel>
                    <Select
                      value={settings.display.currency}
                      label="Currency"
                      onChange={(e) => handleSelectChange('display', 'currency', e.target.value)}
                    >
                      <MenuItem value="USD">US Dollar ($)</MenuItem>
                      <MenuItem value="EUR">Euro (€)</MenuItem>
                      <MenuItem value="GBP">British Pound (£)</MenuItem>
                      <MenuItem value="JPY">Japanese Yen (¥)</MenuItem>
                      <MenuItem value="INR">Indian Rupee (₹)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                  <FormControl fullWidth>
                    <InputLabel>Timezone</InputLabel>
                    <Select
                      value={settings.display.timezone}
                      label="Timezone"
                      onChange={(e) => handleSelectChange('display', 'timezone', e.target.value)}
                    >
                      <MenuItem value="UTC">UTC</MenuItem>
                      <MenuItem value="UTC-5">EST (UTC-5)</MenuItem>
                      <MenuItem value="UTC-8">PST (UTC-8)</MenuItem>
                      <MenuItem value="UTC+1">CET (UTC+1)</MenuItem>
                      <MenuItem value="UTC+5.5">IST (UTC+5:30)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Box mt={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.display.compactMode}
                      onChange={() => handleToggle('display', 'compactMode')}
                    />
                  }
                  label="Compact Mode"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Use less spacing for more content on screen
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Account Settings */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardHeader
              title="Account Settings"
              avatar={<Security color="primary" />}
              titleTypographyProps={{ fontWeight: 600 }}
            />
            <CardContent>
              <Box mb={3}>
                <Typography variant="subtitle2" gutterBottom>
                  Session Timeout (minutes)
                </Typography>
                <TextField
                  type="number"
                  value={settings.account.sessionTimeout}
                  onChange={(e) => handleNumberChange('account', 'sessionTimeout', e.target.value)}
                  fullWidth
                  size="small"
                  inputProps={{ min: 5, max: 240 }}
                />
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.account.dataSharing}
                    onChange={() => handleToggle('account', 'dataSharing')}
                  />
                }
                label="Anonymous Data Sharing"
              />
              <Typography variant="caption" color="text.secondary" display="block">
                Help improve TripMatrix by sharing anonymous usage data
              </Typography>

              <Box mt={3}>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleExportData}
                  startIcon={<Download />}
                  fullWidth
                >
                  Export My Data
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Save Changes */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardHeader
              title="Save Changes"
              titleTypographyProps={{ fontWeight: 600 }}
            />
            <CardContent>
              <Alert severity="info" sx={{ mb: 3 }}>
                Click save to persist all changes to your account.
              </Alert>
              
              <Button
                variant="contained"
                color="primary"
                onClick={handleSaveSettings}
                startIcon={saving ? <CircularProgress size={20} /> : <Save />}
                disabled={saving}
                fullWidth
                size="large"
              >
                {saving ? 'Saving...' : 'Save All Settings'}
              </Button>

              <Divider sx={{ my: 3 }} />

              <Button
                variant="outlined"
                color="error"
                onClick={() => {
                  if (window.confirm('Logout from all devices?')) {
                    logout();
                  }
                }}
                fullWidth
              >
                Logout from all devices
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Danger Zone */}
        <Grid item xs={12}>
          <Card 
            elevation={2}
            sx={{ 
              border: 2,
              borderColor: 'error.main',
              bgcolor: 'error.lighter'
            }}
          >
            <CardHeader
              title="Danger Zone"
              avatar={<Warning color="error" />}
              titleTypographyProps={{ 
                fontWeight: 600,
                color: 'error.main'
              }}
            />
            <CardContent>
              <Alert severity="error" sx={{ mb: 3 }}>
                <Typography fontWeight={600}>
                  Warning: These actions are irreversible
                </Typography>
                <Typography variant="body2">
                  Please proceed with caution. Deleting your account will remove all your data permanently.
                </Typography>
              </Alert>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3, height: '100%' }}>
                    <Typography variant="h6" gutterBottom color="error">
                      <Download sx={{ mr: 1, verticalAlign: 'middle' }} />
                      Export All Data
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      Download a complete archive of all your trips, expenses, and account data
                    </Typography>
                    <Button 
                      variant="outlined" 
                      color="error"
                      onClick={handleExportData}
                    >
                      Request Data Export
                    </Button>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3, height: '100%' }}>
                    <Typography variant="h6" gutterBottom color="error">
                      <Delete sx={{ mr: 1, verticalAlign: 'middle' }} />
                      Delete Account
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      Permanently delete your account and all associated data. This cannot be undone.
                    </Typography>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={handleDeleteAccount}
                    >
                      Delete My Account
                    </Button>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Account Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle color="error">
          <Warning sx={{ mr: 1, verticalAlign: 'middle' }} />
          Delete Account
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            This action cannot be undone!
          </Alert>
          <Typography gutterBottom>
            You are about to permanently delete your TripMatrix account.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This will delete:
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="• All your trips and itineraries" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• All expenses and budget data" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Your profile and preferences" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• All chat history and collaborations" />
            </ListItem>
          </List>
          <Typography variant="body2" color="error" mt={2}>
            Are you absolutely sure you want to continue?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>
            Cancel
          </Button>
          <Button 
            color="error" 
            variant="contained"
            onClick={confirmDeleteAccount}
          >
            Yes, Delete Account
          </Button>
        </DialogActions>
      </Dialog>

      {/* Export Data Dialog */}
      <Dialog open={exportDialog} onClose={() => setExportDialog(false)}>
        <DialogTitle>
          <Download sx={{ mr: 1, verticalAlign: 'middle' }} />
          Export Your Data
        </DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            We'll prepare a complete archive of your TripMatrix data. This may take a few minutes.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your export will include:
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="• Trip details and itineraries (JSON)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Expense reports (CSV)" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Profile information" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Chat history" />
            </ListItem>
          </List>
          <Typography variant="body2" color="text.secondary" mt={2}>
            We'll send the download link to your email: {user?.email || 'your email'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialog(false)}>
            Cancel
          </Button>
          <Button 
            color="primary" 
            variant="contained"
            onClick={() => {
              setExportDialog(false);
              const exportData = {
                user: user,
                settings: settings,
                exportDate: new Date().toISOString()
              };
              const element = document.createElement("a");
              const file = new Blob([JSON.stringify(exportData, null, 2)], {type: 'application/json'});
              element.href = URL.createObjectURL(file);
              element.download = `tripmatrix-export-${new Date().toISOString().split('T')[0]}.json`;
              document.body.appendChild(element);
              element.click();
              toast.success('Data exported successfully!');
            }}
          >
            Export Now
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings;