import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Button,
  IconButton,
  Container,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Link,
  Grid  // ← ADDED Grid import
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Flight as FlightIcon,
  SmartToy as SmartToyIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  BarChart as BarChartIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  GitHub,
  LinkedIn,
  Twitter,
  Email,
  Copyright,
  Favorite
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(min-width:900px)');
  const currentYear = new Date().getFullYear();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Trips', icon: <FlightIcon />, path: '/trips' },
    { text: 'AI Planner', icon: <SmartToyIcon />, path: '/ai-planner' },
    { text: 'Analytics', icon: <BarChartIcon />, path: '/analytics' },
  ];

  const drawer = (
    <Box sx={{ width: 280, p: 2 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" fontWeight={700} sx={{ background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          TripMatrix
        </Typography>
        <IconButton onClick={handleDrawerToggle}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider sx={{ mb: 2 }} />
      <List>
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
            sx={{
              borderRadius: 2,
              mb: 1,
              '&:hover': { backgroundColor: 'rgba(233, 69, 96, 0.1)' }
            }}
          >
            <ListItemIcon sx={{ color: '#e94560', minWidth: 40 }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 500 }} />
          </ListItem>
        ))}
      </List>
      <Divider sx={{ my: 2 }} />
      <List>
        <ListItem button onClick={() => { navigate('/profile'); setMobileOpen(false); }} sx={{ borderRadius: 2, mb: 1 }}>
          <ListItemIcon sx={{ color: '#a1a1aa', minWidth: 40 }}><PersonIcon /></ListItemIcon>
          <ListItemText primary="Profile" />
        </ListItem>
        <ListItem button onClick={() => { navigate('/settings'); setMobileOpen(false); }} sx={{ borderRadius: 2 }}>
          <ListItemIcon sx={{ color: '#a1a1aa', minWidth: 40 }}><SettingsIcon /></ListItemIcon>
          <ListItemText primary="Settings" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar
        position="sticky"
        sx={{
          bgcolor: 'background.paper',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          {/* Logo and Menu Icon */}
          <Box display="flex" alignItems="center">
            {!isMobile && (
              <IconButton onClick={handleDrawerToggle} sx={{ mr: 2 }}>
                <MenuIcon />
              </IconButton>
            )}
            <Typography
              variant="h5"
              onClick={() => navigate('/dashboard')}
              sx={{
                fontWeight: 700,
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              TripMatrix
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          {isMobile && (
            <Box display="flex" alignItems="center" gap={1}>
              {menuItems.map((item) => (
                <Button
                  key={item.text}
                  onClick={() => navigate(item.path)}
                  sx={{
                    color: 'text.primary',
                    fontWeight: 500,
                    '&:hover': { color: '#e94560' }
                  }}
                >
                  {item.text}
                </Button>
              ))}
            </Box>
          )}

          {/* User Menu */}
          <Box display="flex" alignItems="center" gap={2}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate('/trips/create')}
              sx={{
                borderColor: '#e94560',
                color: '#e94560',
                '&:hover': { borderColor: '#ff6b6b', backgroundColor: 'rgba(233, 69, 96, 0.05)' }
              }}
            >
              + New Trip
            </Button>

            <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
              <Avatar sx={{ bgcolor: '#e94560', width: 40, height: 40 }}>
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              PaperProps={{ sx: { mt: 1.5, minWidth: 180, borderRadius: 3 } }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2" fontWeight={600}>{user?.fullName || 'User'}</Typography>
                <Typography variant="caption" color="text.secondary">{user?.email || 'user@example.com'}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}>
                <PersonIcon fontSize="small" sx={{ mr: 2 }} /> Profile
              </MenuItem>
              <MenuItem onClick={() => { navigate('/settings'); handleMenuClose(); }}>
                <SettingsIcon fontSize="small" sx={{ mr: 2 }} /> Settings
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                <LogoutIcon fontSize="small" sx={{ mr: 2 }} /> Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={mobileOpen} onClose={handleDrawerToggle}>
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default', p: 3 }}>
        <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
          <Outlet />
        </Container>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          mt: 'auto',
          py: 4,
          px: 2,
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          background: 'rgba(15, 15, 26, 0.8)',
          backdropFilter: 'blur(20px)'
        }}
      >
        <Container maxWidth="xl">
          <Grid container spacing={4}>
            {/* Brand Column */}
            <Grid item xs={12} sm={4}>
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block'
                  }}
                >
                  TripMatrix
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 2 }}>
                Smart Travel Planning & Management Suite
              </Typography>
              <Box display="flex" gap={2}>
                <IconButton
                  size="small"
                  sx={{ color: '#a1a1aa', '&:hover': { color: '#e94560' } }}
                  onClick={() => window.open('https://github.com', '_blank')}
                >
                  <GitHub fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  sx={{ color: '#a1a1aa', '&:hover': { color: '#e94560' } }}
                  onClick={() => window.open('https://linkedin.com', '_blank')}
                >
                  <LinkedIn fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  sx={{ color: '#a1a1aa', '&:hover': { color: '#e94560' } }}
                  onClick={() => window.open('https://twitter.com', '_blank')}
                >
                  <Twitter fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  sx={{ color: '#a1a1aa', '&:hover': { color: '#e94560' } }}
                  onClick={() => window.open('mailto:support@tripmatrix.com')}
                >
                  <Email fontSize="small" />
                </IconButton>
              </Box>
            </Grid>

            {/* Quick Links */}
            <Grid item xs={12} sm={4}>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2, color: '#ffffff' }}>
                Quick Links
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Link
                  href="#"
                  onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}
                  sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' }, cursor: 'pointer' }}
                >
                  Dashboard
                </Link>
                <Link
                  href="#"
                  onClick={(e) => { e.preventDefault(); navigate('/trips'); }}
                  sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' }, cursor: 'pointer' }}
                >
                  My Trips
                </Link>
                <Link
                  href="#"
                  onClick={(e) => { e.preventDefault(); navigate('/ai-planner'); }}
                  sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' }, cursor: 'pointer' }}
                >
                  AI Planner
                </Link>
                <Link
                  href="#"
                  onClick={(e) => { e.preventDefault(); navigate('/analytics'); }}
                  sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' }, cursor: 'pointer' }}
                >
                  Analytics
                </Link>
              </Box>
            </Grid>

            {/* Support */}
            <Grid item xs={12} sm={4}>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2, color: '#ffffff' }}>
                Support
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Link href="#" sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' } }}>
                  Help Center
                </Link>
                <Link href="#" sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' } }}>
                  Privacy Policy
                </Link>
                <Link href="#" sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' } }}>
                  Terms of Service
                </Link>
                <Link href="#" sx={{ color: '#a1a1aa', textDecoration: 'none', '&:hover': { color: '#e94560' } }}>
                  Contact Us
                </Link>
              </Box>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.05)' }} />

          {/* Copyright */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="body2" sx={{ color: '#a1a1aa', display: 'flex', alignItems: 'center' }}>
              <Copyright sx={{ fontSize: 14, mr: 0.5 }} />
              {currentYear} TripMatrix. All rights reserved.
            </Typography>
            <Typography variant="body2" sx={{ color: '#a1a1aa', display: 'flex', alignItems: 'center' }}>
              Made with <Favorite sx={{ fontSize: 14, mx: 0.5, color: '#e94560' }} /> for travelers worldwide
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default MainLayout;