import React, { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  IconButton,
  InputAdornment,
  CircularProgress,
  Avatar,
  Stepper,
  Step,
  StepLabel,
  Fade,
  Grid,
  useMediaQuery,
  Alert
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  FlightTakeoff,
  ArrowForward,
  ArrowBack,
  CheckCircle,
  LocationOn,
  Public,
  Star
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Register = () => {
  const { register, loading } = useAuth();
  const isDesktop = useMediaQuery('(min-width:1200px)');
  
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [registerError, setRegisterError] = useState('');

  const steps = ['Personal Info', 'Account Details', 'Complete'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (registerError) setRegisterError('');
  };

  const validateStep = () => {
    const newErrors = {};
    if (activeStep === 0) {
      if (!formData.fullName) newErrors.fullName = 'Full name is required';
      else if (formData.fullName.length < 2) newErrors.fullName = 'Name must be at least 2 characters';
    } else if (activeStep === 1) {
      if (!formData.email) newErrors.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email';
      if (!formData.password) newErrors.password = 'Password is required';
      else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    }
    return newErrors;
  };

  const handleNext = () => {
    const stepErrors = validateStep();
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => setActiveStep((prev) => prev - 1);

  const handleSubmit = async () => {
    const { fullName, email, password } = formData;
    const result = await register({ fullName, email, password });
    if (!result?.success) setRegisterError('Registration failed. Please try again.');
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
                <motion.div whileHover={{ scale: 1.05 }}>
                  <Avatar sx={{ width: 100, height: 100, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', margin: '0 auto', mb: 3 }}>
                    <FlightTakeoff sx={{ fontSize: 50 }} />
                  </Avatar>
                </motion.div>
                <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Join TripMatrix
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 500, mb: 3, opacity: 0.9 }}>Start Your Travel Journey Today</Typography>
                <Typography variant="body1" sx={{ mb: 4, opacity: 0.7, maxWidth: 400, mx: 'auto' }}>
                  Create an account to start planning smarter trips with AI assistance
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 300, mx: 'auto' }}>
                  {['AI-Powered Itineraries', 'Expense Tracking', 'Collaborative Planning'].map((feature, index) => (
                    <motion.div key={index} whileHover={{ x: 10 }}>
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
            style={{ width: '100%', maxWidth: 500 }}
          >
            <Fade in timeout={800}>
              <Box>
                {!isDesktop && (
                  <Box textAlign="center" mb={4}>
                    <motion.div whileHover={{ scale: 1.05 }}>
                      <Avatar sx={{ width: 80, height: 80, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', margin: '0 auto', mb: 2 }}>
                        <FlightTakeoff sx={{ fontSize: 40 }} />
                      </Avatar>
                    </motion.div>
                    <Typography variant="h4" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      TripMatrix
                    </Typography>
                  </Box>
                )}

                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                  <Typography variant="h3" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #e94560 0%, #f5a623 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Create account
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                    Already have one?{' '}
                    <Link to="/login" style={{ color: '#e94560', fontWeight: 600, textDecoration: 'none' }}>
                      Sign in
                    </Link>
                  </Typography>
                </Box>

                {registerError && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{registerError}</Alert>}

                <Stepper activeStep={activeStep} sx={{ mb: 4, '& .MuiStepLabel-label': { color: '#a1a1aa' } }}>
                  {steps.map((label) => (
                    <Step key={label}>
                      <StepLabel>{label}</StepLabel>
                    </Step>
                  ))}
                </Stepper>

                {activeStep === 0 && (
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    error={!!errors.fullName}
                    helperText={errors.fullName}
                    sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#a1a1aa' }} /></InputAdornment> }}
                  />
                )}

                {activeStep === 1 && (
                  <>
                    <TextField
                      fullWidth
                      label="Email Address"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      error={!!errors.email}
                      helperText={errors.email}
                      sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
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
                      sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#a1a1aa' }} /></InputAdornment>,
                        endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)}>{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>
                      }}
                    />
                    <TextField
                      fullWidth
                      label="Confirm Password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      error={!!errors.confirmPassword}
                      helperText={errors.confirmPassword}
                      sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#a1a1aa' }} /></InputAdornment>,
                        endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>
                      }}
                    />
                  </>
                )}

                {activeStep === 2 && (
                  <Box textAlign="center" py={3}>
                    <CheckCircle sx={{ fontSize: 80, color: '#10b981', mb: 2 }} />
                    <Typography variant="h5" fontWeight={600} gutterBottom>Ready to Start!</Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>Click the button below to complete your registration</Typography>
                    <Paper sx={{ p: 2, bgcolor: 'rgba(233, 69, 96, 0.05)', mt: 2, borderRadius: 2 }}>
                      <Typography align="left" variant="body2"><strong>Name:</strong> {formData.fullName}</Typography>
                      <Typography align="left" variant="body2"><strong>Email:</strong> {formData.email}</Typography>
                    </Paper>
                  </Box>
                )}

                <Box display="flex" justifyContent="space-between" mt={3}>
                  <Button onClick={handleBack} disabled={activeStep === 0} variant="outlined" startIcon={<ArrowBack />} sx={{ color: '#e94560', borderColor: '#e94560' }}>
                    Back
                  </Button>
                  {activeStep === steps.length - 1 ? (
                    <Button variant="contained" onClick={handleSubmit} disabled={loading} endIcon={!loading && <ArrowForward />} sx={{ background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)', '&:hover': { background: 'linear-gradient(135deg, #d43f57 0%, #e55a5a 100%)' } }}>
                      {loading ? <CircularProgress size={24} /> : 'Create Account →'}
                    </Button>
                  ) : (
                    <Button variant="contained" onClick={handleNext} endIcon={<ArrowForward />} sx={{ background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)' }}>
                      Next
                    </Button>
                  )}
                </Box>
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

export default Register;