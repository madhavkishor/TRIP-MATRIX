import React, { Suspense, lazy, useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { TripsProvider } from './context/TripsContext';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import MainLayout from './layouts/MainLayout';

// Lazy load pages
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Trips = lazy(() => import('./pages/Trips'));
const AIPlanner = lazy(() => import('./pages/AIPlanner'));
const TripDetail = lazy(() => import('./pages/TripDetail'));
const CreateTrip = lazy(() => import('./pages/CreateTrip'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const Analytics = lazy(() => import('./pages/Analytics'));

// Professional loading component
const ProfessionalLoading = () => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    background: 'radial-gradient(circle at 30% 10%, #1a1a2e 0%, #16213e 50%, #0f0f1a 100%)',
    color: 'white'
  }}>
    <div style={{
      width: 60,
      height: 60,
      borderRadius: '50%',
      border: '3px solid rgba(255, 255, 255, 0.2)',
      borderTopColor: '#e94560',
      animation: 'spin 1s linear infinite',
      marginBottom: 20
    }} />
    <h2 style={{ 
      fontWeight: 600, 
      marginBottom: 8,
      background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent'
    }}>
      TripMatrix
    </h2>
    <p style={{ opacity: 0.7, fontSize: '0.875rem' }}>
      Loading your travel experience...
    </p>
    <style>{`
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

function App() {
  const [themeMode, setThemeMode] = useState('dark');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setThemeMode(savedTheme);
  }, []);

  // Modern color scheme - No blue! Only warm colors, purples, pinks, oranges
  const theme = createTheme({
    palette: {
      mode: themeMode,
      primary: {
        main: '#e94560',
        light: '#ff6b6b',
        dark: '#c62a47',
        contrastText: '#ffffff'
      },
      secondary: {
        main: '#f5a623',
        light: '#ffbc4a',
        dark: '#d4880f',
        contrastText: '#ffffff'
      },
      success: {
        main: '#10b981',
        light: '#34d399',
        dark: '#059669'
      },
      warning: {
        main: '#f97316',
        light: '#fb923c',
        dark: '#ea580c'
      },
      error: {
        main: '#ef4444',
        light: '#f87171',
        dark: '#dc2626'
      },
      info: {
        main: '#8b5cf6',
        light: '#a78bfa',
        dark: '#7c3aed'
      },
      background: {
        default: '#0f0f1a',
        paper: '#1a1a2e'
      },
      text: {
        primary: '#ffffff',
        secondary: '#a1a1aa',
        disabled: '#71717a'
      },
      divider: '#27272a'
    },
    typography: {
      fontFamily: '"Inter", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 800, fontSize: '3rem', letterSpacing: '-0.02em' },
      h2: { fontWeight: 700, fontSize: '2.5rem', letterSpacing: '-0.02em' },
      h3: { fontWeight: 700, fontSize: '2rem', letterSpacing: '-0.02em' },
      h4: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.02em' },
      h5: { fontWeight: 600, fontSize: '1.25rem' },
      h6: { fontWeight: 600, fontSize: '1rem' },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.3px' }
    },
    shape: { borderRadius: 16 },
    shadows: [
      'none',
      '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
      '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      ...Array(18).fill('none')
    ],
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            fontWeight: 600,
            textTransform: 'none',
            padding: '10px 24px',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': { transform: 'translateY(-2px)' }
          },
          containedPrimary: {
            background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)',
            '&:hover': { background: 'linear-gradient(135deg, #d43f57 0%, #e55a5a 100%)', boxShadow: '0 10px 20px -5px rgba(233, 69, 96, 0.4)' }
          },
          containedSecondary: {
            background: 'linear-gradient(135deg, #f5a623 0%, #ffbc4a 100%)',
            '&:hover': { background: 'linear-gradient(135deg, #e09518 0%, #efa435 100%)', boxShadow: '0 10px 20px -5px rgba(245, 166, 35, 0.4)' }
          },
          outlined: { borderWidth: '2px', '&:hover': { borderWidth: '2px' } }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 24,
            background: 'linear-gradient(135deg, rgba(26, 26, 46, 0.9) 0%, rgba(22, 22, 46, 0.95) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            transition: 'all 0.3s ease',
            '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)' }
          }
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: 'rgba(15, 15, 26, 0.8)',
            backdropFilter: 'blur(20px)',
            boxShadow: 'none',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
          }
        }
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            background: 'linear-gradient(180deg, #1a1a2e 0%, #0f0f1a 100%)',
            borderRight: 'none'
          }
        }
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              backgroundColor: '#1a1a2e',
              transition: 'all 0.2s',
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#e94560' },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: '2px', borderColor: '#e94560' }
            },
            '& .MuiInputLabel-root': { color: '#a1a1aa' },
            '& .MuiInputLabel-root.Mui-focused': { color: '#e94560' },
            '& .MuiOutlinedInput-input': { color: '#ffffff' }
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 12, fontWeight: 500 },
          filledPrimary: { background: 'linear-gradient(135deg, #e94560 0%, #ff6b6b 100%)' },
          filledSecondary: { background: 'linear-gradient(135deg, #f5a623 0%, #ffbc4a 100%)' }
        }
      },
      MuiSelect: {
        styleOverrides: {
          select: {
            backgroundColor: '#1a1a2e',
            color: '#ffffff'
          }
        }
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: '#1a1a2e',
            color: '#ffffff'
          }
        }
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            color: '#ffffff',
            '&:hover': { backgroundColor: 'rgba(233, 69, 96, 0.1)' }
          }
        }
      },
      MuiDialog: {
        styleOverrides: {
          paper: { backgroundColor: '#1a1a2e' }
        }
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: { color: '#ffffff' }
        }
      },
      MuiDialogContent: {
        styleOverrides: {
          root: { color: '#a1a1aa' }
        }
      },
      MuiAlert: {
        styleOverrides: {
          standardError: { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171' },
          standardSuccess: { backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#34d399' },
          standardInfo: { backgroundColor: 'rgba(233, 69, 96, 0.1)', color: '#ff6b6b' },
          standardWarning: { backgroundColor: 'rgba(245, 166, 35, 0.1)', color: '#ffbc4a' }
        }
      },
      MuiTab: {
        styleOverrides: {
          root: { color: '#a1a1aa' },
          rootMuiSelected: { color: '#e94560' }
        }
      },
      MuiTabs: {
        styleOverrides: {
          indicator: { backgroundColor: '#e94560' }
        }
      },
      MuiSwitch: {
        styleOverrides: {
          track: { backgroundColor: '#334155' },
          switchBase: {
            '&.Mui-checked': { color: '#e94560' },
            '&.Mui-checked + .MuiSwitch-track': { backgroundColor: '#e94560', opacity: 0.5 }
          }
        }
      }
    }
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: #1a1a2e; border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: #e94560; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #ff6b6b; }
        
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .fade-in-up { animation: fadeInUp 0.6s ease-out; }
        
        .gradient-text {
          background: linear-gradient(135deg, #e94560 0%, #f5a623 50%, #ff6b6b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .glass-effect {
          background: rgba(26, 26, 46, 0.7);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      `}</style>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a2e',
              color: '#ffffff',
              borderRadius: 12,
              padding: '16px 20px',
              border: '1px solid rgba(233, 69, 96, 0.3)',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#ffffff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#ffffff' } }
          }}
        />
        <Suspense fallback={<ProfessionalLoading />}>
          <Routes>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/trips" element={<Trips />} />
              <Route path="/trips/:id" element={<TripDetail />} />
              <Route path="/trips/create" element={<CreateTrip />} />
              <Route path="/ai-planner" element={<AIPlanner />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/analytics" element={<Analytics />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export default App;