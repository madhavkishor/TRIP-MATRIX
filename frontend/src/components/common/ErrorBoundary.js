import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { ErrorOutline, Refresh, Home } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback 
        error={this.state.error} 
        resetError={() => this.setState({ hasError: false })}
      />;
    }

    return this.props.children;
  }
}

const ErrorFallback = ({ error, resetError }) => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        p: 3,
        bgcolor: '#f8fafc'
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          maxWidth: 500,
          textAlign: 'center',
          borderRadius: 4
        }}
      >
        <ErrorOutline sx={{ fontSize: 80, color: '#ef4444', mb: 2 }} />
        
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Oops! Something went wrong
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph>
          We're sorry for the inconvenience. Please try refreshing the page or contact support if the problem persists.
        </Typography>

        {process.env.NODE_ENV === 'development' && error && (
          <Paper
            sx={{
              p: 2,
              mt: 2,
              mb: 3,
              bgcolor: '#fee2e2',
              color: '#991b1b',
              textAlign: 'left',
              overflow: 'auto',
              maxHeight: 200
            }}
          >
            <Typography variant="body2" component="pre">
              {error.toString()}
            </Typography>
          </Paper>
        )}

        <Box display="flex" gap={2} justifyContent="center">
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </Button>
          <Button
            variant="outlined"
            startIcon={<Home />}
            onClick={() => {
              resetError();
              navigate('/');
            }}
          >
            Go Home
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ErrorBoundary;