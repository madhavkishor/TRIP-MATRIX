import React, { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Avatar,
  Fade,
  Grid,
  useMediaQuery
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  FlightTakeoff,
  ArrowForward,
  Sparkles,
  Compass,
  Globe,
  Star
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Login = () => {
  const { login, loading } = useAuth();
  const isDesktop = useMediaQuery('(min-width:1200px)');
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (loginError) setLoginError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email';
    if (!formData.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    const result = await login(formData.email, formData.password);
    if (!result?.success) setLoginError('Invalid email or password');
  };

  const handleDemoLogin = () => {
    setFormData({ email: 'demo@tripmatrix.com', password: 'password123' });
    setTimeout(() => login('demo@tripmatrix.com', 'password123'), 500);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.8, staggerChildren: 0.2 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 30% 10%, #1a1a2e 0%, #16213e 50%, #0f0f1a 100%)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'auto',
        margin: 0,
        padding: 0
      }}
    >
      {/* Animated particles */}
      {[...Array(50)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: Math.random() * 4 + 1,
            height: Math.random() * 4 + 1,
            background: `rgba(233, 69, 96, ${Math.random() * 0.3 + 0.1})`,
            borderRadius: '50%',
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animation: `float ${Math.random() * 10 + 10}s linear infinite`,
            animationDelay: `${Math.random() * 5}s`
          }}
        />
      ))}

      <Grid container sx={{ width: '100%', height: '100%', margin: 0, padding: 0 }}>
        {isDesktop && (
          <Grid item xs={12} md={6} sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              style={{ width: '100%', maxWidth: 500 }}
            >
              <Box sx={{ color: 'white', textAlign: 'center' }}>
                <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.3 }}>
                  <Avatar sx={{ width: 100, height: 100, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', margin: '0 auto', mb: 3, boxShadow: '0 10px 30px rgba(233, 69, 96, 0.3)' }}>
                    <FlightTakeoff sx={{ fontSize: 50, color: 'white' }} />
                  </Avatar>
                </motion.div>

                <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-1px', background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  TripMatrix
                </Typography>

                <Typography variant="h5" sx={{ fontWeight: 500, mb: 3, opacity: 0.9 }}>
                  Smart Travel Planning & Management
                </Typography>

                <Typography variant="body1" sx={{ mb: 4, opacity: 0.7, maxWidth: 400, mx: 'auto' }}>
                  Plan, organize, and manage your travels with AI-powered assistance
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 300, mx: 'auto' }}>
                  {['AI-Powered Itineraries', 'Expense Tracking', 'Collaborative Planning'].map((feature, index) => (
                    <motion.div key={index} whileHover={{ x: 10 }} transition={{ duration: 0.2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(233, 69, 96, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Star sx={{ fontSize: 16, color: '#e94560' }} />
                        </Box>
                        <Typography variant="body1">{feature}</Typography>
                      </Box>
                    </motion.div>
                  ))}
                </Box>
              </Box>
            </motion.div>
          </Grid>
        )}

        <Grid item xs={12} md={6} sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', p: { xs: 2, md: 4 } }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ width: '100%', maxWidth: 450 }}
          >
            <Fade in timeout={800}>
              <Box>
                {!isDesktop && (
                  <Box textAlign="center" mb={4}>
                    <motion.div whileHover={{ scale: 1.05 }}>
                      <Avatar sx={{ width: 80, height: 80, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', margin: '0 auto', mb: 2 }}>
                        <FlightTakeoff sx={{ fontSize: 40, color: 'white' }} />
                      </Avatar>
                    </motion.div>
                    <Typography variant="h4" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      TripMatrix
                    </Typography>
                  </Box>
                )}

                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                  <Typography variant="h3" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Welcome
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                    New here?{' '}
                    <Link to="/register" style={{ color: '#e94560', fontWeight: 600, textDecoration: 'none' }}>
                      Create account
                    </Link>
                  </Typography>
                </Box>

                {loginError && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{loginError}</Alert>}

                <form onSubmit={handleSubmit}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={!!errors.email}
                    helperText={errors.email}
                    sx={{ mb: 3 }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#a1a1aa' }} /></InputAdornment> }}
                  />

                  <TextField
                    fullWidth
                    label="Password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    error={!!errors.password}
                    helperText={errors.password}
                    sx={{ mb: 2 }}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#a1a1aa' }} /></InputAdornment>,
                      endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)}>{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>
                    }}
                  />

                  <Box display="flex" justifyContent="flex-end" mb={3}>
                    <Button variant="text" sx={{ color: '#a1a1aa', '&:hover': { color: '#e94560' } }} onClick={() => alert('Password reset coming soon!')}>
                      Forgot password?
                    </Button>
                  </Box>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} endIcon={!loading && <ArrowForward />} sx={{ py: 1.8, mb: 2 }}>
                      {loading ? <CircularProgress size={24} /> : 'Sign In →'}
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button fullWidth variant="outlined" size="large" onClick={handleDemoLogin} disabled={loading} sx={{ py: 1.5, borderColor: '#e94560', color: '#e94560' }}>
                      Try Demo Account
                    </Button>
                  </motion.div>
                </form>
              </Box>
            </Fade>
          </motion.div>
        </Grid>
      </Grid>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 0.6; }
          90% { opacity: 0.6; }
          100% { transform: translateY(-100vh) translateX(100px); opacity: 0; }
        }
      `}</style>
    </Box>
  );
};

export default Login;