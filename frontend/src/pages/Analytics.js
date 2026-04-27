import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Paper,
  Divider
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import {
  FlightTakeoff,
  AttachMoney,
  CalendarToday,
  LocationOn,
  Public,
  TrendingUp
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripsContext';

const Analytics = () => {
  const { user } = useAuth();
  const { trips } = useTrips();
  const [timeRange, setTimeRange] = useState('year');
  const [loading, setLoading] = useState(true);
  const [userAnalytics, setUserAnalytics] = useState({
    totalTrips: 0,
    totalDays: 0,
    totalSpent: 0,
    avgBudget: 0,
    countries: 0,
    cities: 0,
    upcomingTrips: 0,
    completedTrips: 0,
    monthlyData: [],
    categoryData: [],
    destinationData: [],
    expenseBreakdown: []
  });

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#3b82f6', '#14b8a6'];

  // Load user-specific analytics
  useEffect(() => {
    if (user) {
      loadUserAnalytics();
    }
  }, [user]);

  // Regenerate analytics when trips or timeRange changes
  useEffect(() => {
    if (user && trips) {
      generateAnalyticsFromTrips();
    }
  }, [trips, timeRange, user]);

  const loadUserAnalytics = () => {
    setLoading(true);
    
    try {
      const userId = user?.id;
      if (!userId) {
        setLoading(false);
        return;
      }

      const storageKey = `analytics_${userId}`;
      const savedAnalytics = localStorage.getItem(storageKey);
      
      if (savedAnalytics) {
        setUserAnalytics(JSON.parse(savedAnalytics));
      } else {
        generateAnalyticsFromTrips();
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save analytics whenever they change
  useEffect(() => {
    if (user && !loading) {
      const userId = user?.id;
      const storageKey = `analytics_${userId}`;
      localStorage.setItem(storageKey, JSON.stringify(userAnalytics));
    }
  }, [userAnalytics, user, loading]);

  const generateAnalyticsFromTrips = () => {
    if (!trips || trips.length === 0) {
      setUserAnalytics({
        totalTrips: 0,
        totalDays: 0,
        totalSpent: 0,
        avgBudget: 0,
        countries: 0,
        cities: 0,
        upcomingTrips: 0,
        completedTrips: 0,
        monthlyData: [],
        categoryData: [],
        destinationData: [],
        expenseBreakdown: []
      });
      return;
    }

    // Calculate statistics from user's actual trips
    const totalTrips = trips.length;
    
    // Parse each budget as number before adding
    const totalSpent = trips.reduce((sum, trip) => {
      const budget = parseFloat(trip.budget) || 0;
      return sum + budget;
    }, 0);
    
    const totalDays = trips.reduce((sum, trip) => sum + (parseInt(trip.days) || 0), 0);
    
    // Get unique countries
    const countries = new Set();
    const destinations = [];
    trips.forEach(trip => {
      const dest = trip.destination?.split(',').pop().trim() || 'Unknown';
      countries.add(dest);
      destinations.push({
        name: trip.destination,
        trips: 1,
        spent: parseFloat(trip.budget) || 0,
        days: parseInt(trip.days) || 0
      });
    });

    // Aggregate destination data
    const destMap = new Map();
    destinations.forEach(dest => {
      if (destMap.has(dest.name)) {
        const existing = destMap.get(dest.name);
        existing.trips += 1;
        existing.spent += dest.spent;
        existing.days += dest.days;
      } else {
        destMap.set(dest.name, { ...dest });
      }
    });

    const destinationData = Array.from(destMap.values()).map(d => ({
      ...d,
      avgPerTrip: Math.round(d.spent / d.trips)
    }));

    // Category data from trip categories
    const categoryCount = {};
    trips.forEach(trip => {
      const cat = trip.category || 'other';
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });
    
    // Calculate percentages correctly
    const categoryData = Object.entries(categoryCount).map(([name, value]) => ({ 
      name, 
      value,
      percentage: Math.round((value / totalTrips) * 100)
    }));

    // Monthly data (last 12 months)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = months.map(month => {
      const monthTrips = trips.filter(trip => {
        const tripDate = new Date(trip.startDate || Date.now());
        const tripMonth = tripDate.getMonth();
        return months[tripMonth] === month;
      });
      return {
        month,
        trips: monthTrips.length,
        expenses: monthTrips.reduce((sum, t) => sum + (parseFloat(t.budget) || 0), 0),
        days: monthTrips.reduce((sum, t) => sum + (parseInt(t.days) || 0), 0)
      };
    });

    // Expense breakdown
    const expenseBreakdown = [
      { category: 'Flights', amount: Math.round(totalSpent * 0.35), percentage: 35 },
      { category: 'Hotels', amount: Math.round(totalSpent * 0.32), percentage: 32 },
      { category: 'Food', amount: Math.round(totalSpent * 0.16), percentage: 16 },
      { category: 'Activities', amount: Math.round(totalSpent * 0.12), percentage: 12 },
      { category: 'Transport', amount: Math.round(totalSpent * 0.05), percentage: 5 }
    ];

    const now = new Date();
    const upcomingTrips = trips.filter(t => new Date(t.startDate) > now).length;
    const completedTrips = trips.filter(t => new Date(t.startDate) < now).length;

    const analytics = {
      totalTrips,
      totalDays,
      totalSpent,
      avgBudget: totalTrips ? Math.round(totalSpent / totalTrips) : 0,
      countries: countries.size,
      cities: destinations.length,
      upcomingTrips,
      completedTrips,
      monthlyData,
      categoryData,
      destinationData: destinationData.slice(0, 5),
      expenseBreakdown
    };

    setUserAnalytics(analytics);
  };

  // Format currency for display
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <Box textAlign="center">
          <CircularProgress size={60} thickness={4} sx={{ mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Loading your analytics...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h3" fontWeight={800} gutterBottom>
            Travel Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Track your personal travel patterns and spending habits
          </Typography>
        </Box>
        
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Time Range</InputLabel>
          <Select
            value={timeRange}
            label="Time Range"
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <MenuItem value="month">This Month</MenuItem>
            <MenuItem value="quarter">Last 3 Months</MenuItem>
            <MenuItem value="year">This Year</MenuItem>
            <MenuItem value="all">All Time</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {userAnalytics.totalTrips === 0 ? (
        <Paper sx={{ p: 8, textAlign: 'center', borderRadius: 4 }}>
          <TrendingUp sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            No Analytics Data Yet
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Start planning your trips to see your travel analytics here!
          </Typography>
        </Paper>
      ) : (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white'
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <FlightTakeoff sx={{ fontSize: 40, mr: 2 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {userAnalytics.totalTrips}
                      </Typography>
                      <Typography variant="body2">Total Trips</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                color: 'white'
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <AttachMoney sx={{ fontSize: 40, mr: 2 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {formatCurrency(userAnalytics.totalSpent)}
                      </Typography>
                      <Typography variant="body2">Total Spent</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
                color: 'white'
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Public sx={{ fontSize: 40, mr: 2 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {userAnalytics.countries}
                      </Typography>
                      <Typography variant="body2">Countries</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ 
                height: '100%',
                background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
                color: 'white'
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <CalendarToday sx={{ fontSize: 40, mr: 2 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {userAnalytics.totalDays}
                      </Typography>
                      <Typography variant="body2">Days Traveled</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Charts */}
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    Monthly Travel Trend
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={userAnalytics.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip 
                        formatter={(value) => {
                          if (typeof value === 'number') {
                            return value.toLocaleString();
                          }
                          return value;
                        }}
                      />
                      <Legend />
                      <Area 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="trips" 
                        stroke="#6366f1" 
                        fill="#6366f1" 
                        fillOpacity={0.3}
                        name="Trips"
                      />
                      <Area 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="expenses" 
                        stroke="#10b981" 
                        fill="#10b981" 
                        fillOpacity={0.3}
                        name="Expenses ($)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    Trip Categories
                  </Typography>
                  {userAnalytics.categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={userAnalytics.categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {userAnalytics.categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <Box textAlign="center" py={4}>
                      <Typography color="text.secondary">No category data</Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Top Destinations Table */}
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    Your Top Destinations
                  </Typography>
                  {userAnalytics.destinationData.length > 0 ? (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Destination</TableCell>
                            <TableCell align="center">Trips</TableCell>
                            <TableCell align="center">Days</TableCell>
                            <TableCell align="right">Total Spent</TableCell>
                            <TableCell align="right">Avg per Trip</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {userAnalytics.destinationData.map((dest, index) => (
                            <TableRow key={index} hover>
                              <TableCell>
                                <Box display="flex" alignItems="center">
                                  <LocationOn sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                                  <Typography fontWeight={500}>{dest.name}</Typography>
                                </Box>
                              </TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={dest.trips} 
                                  size="small" 
                                  color="primary"
                                  variant="outlined"
                                />
                              </TableCell>
                              <TableCell align="center">{dest.days}</TableCell>
                              <TableCell align="right">{formatCurrency(dest.spent)}</TableCell>
                              <TableCell align="right">{formatCurrency(dest.avgPerTrip)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box textCenter py={4}>
                      <Typography color="text.secondary">No destination data yet</Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  );
};

export default Analytics;