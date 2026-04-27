import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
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
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Paper,
  Tabs,
  Tab,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack,
  LocationOn,
  CalendarToday,
  People,
  AttachMoney,
  Edit,
  Delete,
  Share,
  FlightTakeoff,
  Hotel,
  Restaurant,
  Attractions,
  DirectionsCar,
  Add,
  CheckCircle,
  AccessTime,
  Map,
  PersonAdd,
  Email,
  Cancel,
  Receipt,
  ShoppingBag,
  Museum,
  TheaterComedy,
  Spa,
  DirectionsBus,
  Favorite,
  FavoriteBorder,
  PhotoCamera
} from '@mui/icons-material';
import { useTrips } from '../context/TripsContext';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip as RechartsTooltip } from 'recharts';
import PhotoGallery from '../components/PhotoGallery';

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

const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTripById, updateTrip, deleteTrip } = useTrips();
  const { user } = useAuth();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [expenses, setExpenses] = useState([]);
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    category: 'food',
    paidBy: 'You',
    date: new Date().toISOString().split('T')[0],
    split: 'equal'
  });

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [pendingInvites, setPendingInvites] = useState([]);
  const [members, setMembers] = useState([]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];

  const fetchTrip = useCallback(async () => {
    setLoading(true);
    try {
      const foundTrip = getTripById(id);
      if (foundTrip) {
        setTrip(foundTrip);
        setEditForm({
          title: foundTrip.title,
          destination: foundTrip.destination,
          description: foundTrip.description,
          budget: foundTrip.budget,
          members: foundTrip.members
        });

        // Initialize mock data for expenses and members
        setMembers([
          { 
            id: '1', 
            name: user?.fullName || 'You', 
            email: user?.email || 'you@example.com',
            role: 'Organizer', 
            status: 'accepted',
            avatar: null,
            joinedAt: '2024-01-01'
          },
          { 
            id: '2', 
            name: 'Alex Johnson', 
            email: 'alex@example.com',
            role: 'Member', 
            status: 'accepted',
            avatar: null,
            joinedAt: '2024-01-02'
          },
          { 
            id: '3', 
            name: 'Sarah Smith', 
            email: 'sarah@example.com',
            role: 'Member', 
            status: 'pending',
            avatar: null,
            joinedAt: '2024-01-03'
          }
        ]);

        setExpenses([
          {
            id: 'e1',
            description: 'Flight Tickets',
            amount: 450,
            currency: 'USD',
            paidBy: 'You',
            paidById: '1',
            category: 'transport',
            date: '2024-01-10',
            split: ['1', '2']
          },
          {
            id: 'e2',
            description: 'Hotel Booking',
            amount: 600,
            currency: 'USD',
            paidBy: 'Alex Johnson',
            paidById: '2',
            category: 'accommodation',
            date: '2024-01-11',
            split: ['1', '2', '3']
          },
          {
            id: 'e3',
            description: 'Dinner',
            amount: 120,
            currency: 'USD',
            paidBy: 'You',
            paidById: '1',
            category: 'food',
            date: '2024-01-12',
            split: ['1', '2']
          }
        ]);

        setPendingInvites([
          {
            id: 'i1',
            email: 'mike@example.com',
            invitedBy: 'You',
            invitedAt: '2024-01-15',
            status: 'pending',
            role: 'member'
          }
        ]);
      } else {
        toast.error('Trip not found');
        navigate('/trips');
      }
    } catch (error) {
      console.error('Error fetching trip:', error);
      toast.error('Failed to load trip');
    } finally {
      setLoading(false);
    }
  }, [id, getTripById, navigate, user]);

  useEffect(() => {
    fetchTrip();
  }, [fetchTrip]);

  const expenseStats = {
    total: expenses.reduce((sum, exp) => sum + exp.amount, 0),
    byCategory: expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {}),
    byPerson: members.map(member => ({
      name: member.name,
      paid: expenses
        .filter(exp => exp.paidById === member.id)
        .reduce((sum, exp) => sum + exp.amount, 0),
      owes: expenses
        .filter(exp => exp.split.includes(member.id))
        .reduce((sum, exp) => sum + (exp.amount / exp.split.length), 0)
    }))
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleEditClick = () => {
    setEditDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
  };

  const handleEditSave = async () => {
    if (trip) {
      await updateTrip(trip.id, editForm);
      setTrip({ ...trip, ...editForm });
      toast.success('Trip updated successfully');
      handleEditClose();
    }
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (trip) {
      await deleteTrip(trip.id);
      toast.success('Trip deleted successfully');
      setDeleteDialogOpen(false);
      navigate('/trips');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };

  const handleShareClick = () => {
    navigator.clipboard.writeText(`${window.location.origin}/trips/${id}`);
    toast.success('Trip link copied to clipboard');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddExpense = () => {
    setExpenseDialogOpen(true);
  };

  const handleExpenseSubmit = () => {
    if (!newExpense.description || !newExpense.amount) {
      setSnackbar({
        open: true,
        message: 'Please fill in all fields',
        severity: 'error'
      });
      return;
    }

    const expense = {
      id: 'e' + Date.now(),
      description: newExpense.description,
      amount: parseFloat(newExpense.amount),
      currency: 'USD',
      paidBy: newExpense.paidBy,
      paidById: members.find(m => m.name === newExpense.paidBy)?.id || '1',
      category: newExpense.category,
      date: newExpense.date,
      split: members.filter(m => m.status === 'accepted').map(m => m.id)
    };

    setExpenses([...expenses, expense]);
    setExpenseDialogOpen(false);
    setNewExpense({
      description: '',
      amount: '',
      category: 'food',
      paidBy: 'You',
      date: new Date().toISOString().split('T')[0],
      split: 'equal'
    });

    setSnackbar({
      open: true,
      message: 'Expense added successfully!',
      severity: 'success'
    });
  };

  const handleDeleteExpense = (expenseId) => {
    setExpenses(expenses.filter(e => e.id !== expenseId));
    setSnackbar({
      open: true,
      message: 'Expense deleted',
      severity: 'info'
    });
  };

  const handleInviteFriend = () => {
    setInviteDialogOpen(true);
  };

  const handleSendInvite = () => {
    if (!inviteEmail || !inviteEmail.includes('@')) {
      setSnackbar({
        open: true,
        message: 'Please enter a valid email',
        severity: 'error'
      });
      return;
    }

    const newInvite = {
      id: 'i' + Date.now(),
      email: inviteEmail,
      invitedBy: 'You',
      invitedAt: new Date().toISOString().split('T')[0],
      status: 'pending',
      role: inviteRole
    };

    setPendingInvites([...pendingInvites, newInvite]);
    setInviteDialogOpen(false);
    setInviteEmail('');

    setSnackbar({
      open: true,
      message: `Invitation sent to ${inviteEmail}`,
      severity: 'success'
    });
  };

  const handleCancelInvite = (inviteId) => {
    setPendingInvites(pendingInvites.filter(i => i.id !== inviteId));
    setSnackbar({
      open: true,
      message: 'Invitation cancelled',
      severity: 'info'
    });
  };

  const handleResendInvite = (inviteId) => {
    setSnackbar({
      open: true,
      message: 'Invitation resent',
      severity: 'success'
    });
  };

  const handleRemoveMember = (memberId) => {
    if (memberId === '1') {
      setSnackbar({
        open: true,
        message: 'You cannot remove yourself',
        severity: 'error'
      });
      return;
    }

    setMembers(members.filter(m => m.id !== memberId));
    setSnackbar({
      open: true,
      message: 'Member removed',
      severity: 'info'
    });
  };

  const itinerary = trip?.itinerary || {
    summary: trip?.description || `A wonderful trip to ${trip?.destination}`,
    dailyItineraries: [
      {
        day: 1,
        theme: 'Arrival & Exploration',
        activities: [
          { time: '10:00 AM', title: 'Arrival at Airport', type: 'flight', description: 'Arrive at the airport and take a taxi to the hotel' },
          { time: '12:00 PM', title: 'Check-in at Hotel', type: 'hotel', description: 'Check in and freshen up' },
          { time: '2:00 PM', title: 'Lunch at Local Restaurant', type: 'food', description: 'Enjoy local cuisine' },
          { time: '4:00 PM', title: 'City Walking Tour', type: 'sightseeing', description: 'Explore the city center' }
        ]
      },
      {
        day: 2,
        theme: 'Cultural Experience',
        activities: [
          { time: '9:00 AM', title: 'Museum Visit', type: 'attractions', description: 'Visit the national museum' },
          { time: '12:30 PM', title: 'Lunch Break', type: 'food', description: 'Lunch at a cafe' },
          { time: '2:00 PM', title: 'Historical Sites', type: 'sightseeing', description: 'Explore historical landmarks' },
          { time: '7:00 PM', title: 'Dinner Show', type: 'entertainment', description: 'Traditional dinner with performance' }
        ]
      }
    ]
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!trip) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Typography>Trip not found</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box mb={4}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/trips')}
          sx={{ mb: 2 }}
        >
          Back to Trips
        </Button>
        
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h3" fontWeight={800} gutterBottom>
              {trip.title}
            </Typography>
            <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
              <Box display="flex" alignItems="center">
                <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="h6" color="text.secondary">
                  {trip.destination}
                </Typography>
              </Box>
              <Chip
                label={trip.status}
                color={trip.status === 'upcoming' ? 'success' : 'info'}
                size="small"
              />
              {trip.aiGenerated && (
                <Chip
                  label="AI Generated"
                  color="primary"
                  size="small"
                />
              )}
              {/* FIXED: Formatted dates */}
              <Box display="flex" alignItems="center">
                <CalendarToday fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center">
                <AttachMoney fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  ${trip.budget}
                </Typography>
              </Box>
            </Box>
          </Box>
          
          <Box display="flex" gap={1}>
            <IconButton onClick={handleShareClick}>
              <Share />
            </IconButton>
            <IconButton onClick={handleEditClick}>
              <Edit />
            </IconButton>
            <IconButton onClick={handleDeleteClick} color="error">
              <Delete />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid item xs={12} lg={8}>
          {/* Trip Image */}
          <Card sx={{ mb: 3 }}>
            <CardMedia
              component="img"
              height="300"
              image={trip.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800'}
              alt={trip.title}
              sx={{ objectFit: 'cover' }}
            />
          </Card>

          {/* Tabs */}
          <Card sx={{ mb: 3 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={handleTabChange}>
                <Tab label="Overview" />
                <Tab label="Itinerary" />
                <Tab 
                  label={
                    <Badge badgeContent={expenses.length} color="primary">
                      Expenses
                    </Badge>
                  } 
                />
                <Tab 
                  label={
                    <Badge badgeContent={pendingInvites.length} color="warning">
                      Members
                    </Badge>
                  } 
                />
                <Tab label="Photos" />
              </Tabs>
            </Box>

            <CardContent>
              {/* Overview Tab */}
              {tabValue === 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Trip Details
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {trip.description || 'No description available.'}
                  </Typography>
                  
                  <Grid container spacing={3} mt={2}>
                    <Grid item xs={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <CalendarToday color="primary" sx={{ mb: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                          Start Date
                        </Typography>
                        <Typography variant="h6">
                          {formatDate(trip.startDate)}
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <AccessTime color="secondary" sx={{ mb: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                          Duration
                        </Typography>
                        <Typography variant="h6">
                          {trip.days} days
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <People color="success" sx={{ mb: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                          Travelers
                        </Typography>
                        <Typography variant="h6">
                          {members.length}
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <AttachMoney color="warning" sx={{ mb: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                          Budget
                        </Typography>
                        <Typography variant="h6">
                          ${trip.budget}
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>

                  {/* Budget Progress */}
                  <Box mt={4}>
                    <Typography variant="h6" gutterBottom>
                      Budget Progress
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={trip.budget ? (expenseStats.total / trip.budget) * 100 : 0}
                      sx={{ height: 10, borderRadius: 5, mb: 1 }}
                    />
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        Spent: ${expenseStats.total}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Remaining: ${trip.budget - expenseStats.total}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Recent Activity Preview */}
                  <Box mt={4}>
                    <Typography variant="h6" gutterBottom>
                      Recent Activity
                    </Typography>
                    <List>
                      {expenses.slice(0, 2).map((expense) => (
                        <ListItem key={expense.id}>
                          <ListItemIcon>
                            <Receipt color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={`Added expense: ${expense.description}`}
                            secondary={`$${expense.amount} • ${expense.date}`}
                          />
                        </ListItem>
                      ))}
                      {pendingInvites.slice(0, 1).map((invite) => (
                        <ListItem key={invite.id}>
                          <ListItemIcon>
                            <Email color="info" />
                          </ListItemIcon>
                          <ListItemText
                            primary={`Invited: ${invite.email}`}
                            secondary={invite.invitedAt}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </Box>
              )}

              {/* Itinerary Tab */}
              {tabValue === 1 && (
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h6">
                      Trip Itinerary
                    </Typography>
                    <Button
                      startIcon={<Add />}
                      variant="outlined"
                      onClick={() => navigate('/ai-planner')}
                    >
                      Generate with AI
                    </Button>
                  </Box>

                  {trip.aiGenerated && itinerary.summary && (
                    <Paper sx={{ p: 3, mb: 3, bgcolor: 'primary.light', color: 'white' }}>
                      <Typography variant="body1">
                        {itinerary.summary}
                      </Typography>
                    </Paper>
                  )}

                  {itinerary.dailyItineraries?.map((day) => (
                    <Card key={day.day} sx={{ mb: 2 }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Day {day.day}: {day.theme}
                        </Typography>
                        <List>
                          {day.activities?.map((activity, index) => (
                            <ListItem key={index}>
                              <ListItemIcon>
                                {getActivityIcon(activity.type)}
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Box display="flex" justifyContent="space-between">
                                    <Typography variant="subtitle1">
                                      <strong>{activity.time}</strong> - {activity.title}
                                    </Typography>
                                    {activity.estimatedCost && (
                                      <Typography variant="body2" fontWeight={600}>
                                        ${activity.estimatedCost}
                                      </Typography>
                                    )}
                                  </Box>
                                }
                                secondary={activity.description}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </CardContent>
                    </Card>
                  ))}

                  {(!itinerary.dailyItineraries || itinerary.dailyItineraries.length === 0) && (
                    <Box textAlign="center" py={4}>
                      <Map sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        No itinerary planned yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={3}>
                        Create an itinerary to make the most of your trip
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => navigate('/ai-planner')}
                      >
                        Generate Itinerary with AI
                      </Button>
                    </Box>
                  )}
                </Box>
              )}

              {/* Expenses Tab */}
              {tabValue === 2 && (
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h6">
                      Expenses
                    </Typography>
                    <Button
                      startIcon={<Add />}
                      variant="contained"
                      onClick={handleAddExpense}
                    >
                      Add Expense
                    </Button>
                  </Box>

                  <Grid container spacing={3}>
                    <Grid item xs={12} md={8}>
                      <TableContainer component={Paper}>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell>Description</TableCell>
                              <TableCell>Category</TableCell>
                              <TableCell>Paid By</TableCell>
                              <TableCell align="right">Amount</TableCell>
                              <TableCell>Date</TableCell>
                              <TableCell align="center">Actions</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {expenses.map((expense) => (
                              <TableRow key={expense.id}>
                                <TableCell>{expense.description}</TableCell>
                                <TableCell>
                                  <Chip 
                                    label={expense.category} 
                                    size="small"
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell>{expense.paidBy}</TableCell>
                                <TableCell align="right" fontWeight={600}>
                                  ${expense.amount}
                                </TableCell>
                                <TableCell>{expense.date}</TableCell>
                                <TableCell align="center">
                                  <IconButton 
                                    size="small" 
                                    color="error"
                                    onClick={() => handleDeleteExpense(expense.id)}
                                  >
                                    <Delete />
                                  </IconButton>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Expense Summary
                          </Typography>
                          
                          <Box sx={{ height: 200, mb: 2 }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={Object.entries(expenseStats.byCategory).map(([name, value]) => ({
                                    name,
                                    value
                                  }))}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={40}
                                  outerRadius={80}
                                  paddingAngle={5}
                                  dataKey="value"
                                >
                                  {Object.keys(expenseStats.byCategory).map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                                </Pie>
                                <RechartsTooltip />
                                <Legend />
                              </PieChart>
                            </ResponsiveContainer>
                          </Box>

                          <Box mt={2}>
                            <Typography variant="subtitle2" gutterBottom>
                              Total Spent: <strong>${expenseStats.total}</strong>
                            </Typography>
                            
                            <Divider sx={{ my: 2 }} />
                            
                            <Typography variant="subtitle2" gutterBottom>
                              Balance Summary
                            </Typography>
                            
                            {expenseStats.byPerson.map((person, index) => (
                              <Box key={index} sx={{ mt: 1 }}>
                                <Box display="flex" justifyContent="space-between">
                                  <Typography variant="body2">{person.name}</Typography>
                                  <Typography 
                                    variant="body2" 
                                    fontWeight={600}
                                    color={person.paid - person.owes > 0 ? 'success.main' : 'error.main'}
                                  >
                                    ${(person.paid - person.owes).toFixed(2)}
                                  </Typography>
                                </Box>
                                <Typography variant="caption" color="text.secondary">
                                  Paid: ${person.paid} • Owes: ${person.owes.toFixed(2)}
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {/* Members Tab */}
              {tabValue === 3 && (
                <Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h6">
                      Trip Members
                    </Typography>
                    <Button
                      startIcon={<PersonAdd />}
                      variant="contained"
                      onClick={handleInviteFriend}
                    >
                      Invite Friends
                    </Button>
                  </Box>

                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                        Current Members ({members.length})
                      </Typography>
                      <List>
                        {members.map((member) => (
                          <ListItem key={member.id}>
                            <ListItemIcon>
                              <Avatar src={member.avatar}>
                                {member.name.charAt(0)}
                              </Avatar>
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Box display="flex" alignItems="center">
                                  {member.name}
                                  {member.role === 'Organizer' && (
                                    <Chip 
                                      label="Organizer" 
                                      size="small" 
                                      sx={{ ml: 1, height: 20 }}
                                      color="primary"
                                    />
                                  )}
                                </Box>
                              }
                              secondary={member.email}
                            />
                            {member.id !== '1' && (
                              <IconButton 
                                edge="end" 
                                color="error"
                                onClick={() => handleRemoveMember(member.id)}
                              >
                                <Delete />
                              </IconButton>
                            )}
                          </ListItem>
                        ))}
                      </List>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                        Pending Invitations ({pendingInvites.length})
                      </Typography>
                      {pendingInvites.length > 0 ? (
                        <List>
                          {pendingInvites.map((invite) => (
                            <ListItem key={invite.id}>
                              <ListItemIcon>
                                <Avatar>
                                  <Email />
                                </Avatar>
                              </ListItemIcon>
                              <ListItemText
                                primary={invite.email}
                                secondary={`Invited by ${invite.invitedBy} on ${invite.invitedAt} • Role: ${invite.role}`}
                              />
                              <Box>
                                <Tooltip title="Resend Invitation">
                                  <IconButton 
                                    size="small" 
                                    color="primary"
                                    onClick={() => handleResendInvite(invite.id)}
                                  >
                                    <CheckCircle />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Cancel Invitation">
                                  <IconButton 
                                    size="small" 
                                    color="error"
                                    onClick={() => handleCancelInvite(invite.id)}
                                  >
                                    <Cancel />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </ListItem>
                          ))}
                        </List>
                      ) : (
                        <Paper sx={{ p: 3, textAlign: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            No pending invitations
                          </Typography>
                          <Button
                            startIcon={<PersonAdd />}
                            onClick={handleInviteFriend}
                            sx={{ mt: 2 }}
                          >
                            Invite Now
                          </Button>
                        </Paper>
                      )}
                    </Grid>
                  </Grid>
                </Box>
              )}

              {/* Photos Tab */}
              {tabValue === 4 && (
                <Box>
                  <PhotoGallery tripId={id} tripTitle={trip?.title} />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Quick Actions */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Quick Actions
              </Typography>
              
              <List>
                <ListItem button onClick={() => navigate('/ai-planner')}>
                  <ListItemIcon>
                    <FlightTakeoff color="primary" />
                  </ListItemIcon>
                  <ListItemText primary="Generate AI Itinerary" />
                </ListItem>
                <ListItem button onClick={() => window.open('https://www.booking.com', '_blank')}>
                  <ListItemIcon>
                    <Hotel color="secondary" />
                  </ListItemIcon>
                  <ListItemText primary="Book Hotels" />
                </ListItem>
                <ListItem button onClick={() => window.open('https://www.google.com/travel/flights', '_blank')}>
                  <ListItemIcon>
                    <FlightTakeoff color="success" />
                  </ListItemIcon>
                  <ListItemText primary="Book Flights" />
                </ListItem>
                <ListItem button onClick={() => window.open('https://www.rentalcars.com', '_blank')}>
                  <ListItemIcon>
                    <DirectionsCar color="warning" />
                  </ListItemIcon>
                  <ListItemText primary="Rent a Car" />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Trip Info Card */}
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Trip Information
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CalendarToday color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Dates"
                    secondary={`${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <People color="secondary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Travelers"
                    secondary={members.length}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <AttachMoney color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Budget"
                    secondary={`$${trip.budget}`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LocationOn color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Destination"
                    secondary={trip.destination}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Receipt color="info" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Expenses"
                    secondary={`$${expenseStats.total} spent`}
                  />
                </ListItem>
              </List>
            </CardContent>
            <CardActions>
              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate('/ai-planner')}
              >
                Plan Activities
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      {/* Add Expense Dialog */}
      <Dialog open={expenseDialogOpen} onClose={() => setExpenseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Expense</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={newExpense.description}
                onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                placeholder="e.g., Flight tickets, Hotel, Dinner"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Amount"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                InputProps={{ startAdornment: '$' }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={newExpense.category}
                  label="Category"
                  onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                >
                  <MenuItem value="food">Food & Dining</MenuItem>
                  <MenuItem value="transport">Transportation</MenuItem>
                  <MenuItem value="accommodation">Accommodation</MenuItem>
                  <MenuItem value="activities">Activities</MenuItem>
                  <MenuItem value="shopping">Shopping</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Paid By</InputLabel>
                <Select
                  value={newExpense.paidBy}
                  label="Paid By"
                  onChange={(e) => setNewExpense({...newExpense, paidBy: e.target.value})}
                >
                  {members.map(member => (
                    <MenuItem key={member.id} value={member.name}>
                      {member.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Date"
                value={newExpense.date}
                onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExpenseDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleExpenseSubmit}>
            Add Expense
          </Button>
        </DialogActions>
      </Dialog>

      {/* Invite Friend Dialog */}
      <Dialog open={inviteDialogOpen} onClose={() => setInviteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Invite Friend</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="friend@example.com"
                helperText="We'll send an invitation email to this address"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={inviteRole}
                  label="Role"
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <MenuItem value="member">Member (can view and add expenses)</MenuItem>
                  <MenuItem value="editor">Editor (can edit trip details)</MenuItem>
                  <MenuItem value="viewer">Viewer (view only)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSendInvite}>
            Send Invitation
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditClose}>
        <DialogTitle>Edit Trip</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="title"
            label="Trip Title"
            fullWidth
            value={editForm.title}
            onChange={handleInputChange}
          />
          <TextField
            margin="dense"
            name="destination"
            label="Destination"
            fullWidth
            value={editForm.destination}
            onChange={handleInputChange}
          />
          <TextField
            margin="dense"
            name="description"
            label="Description"
            fullWidth
            multiline
            rows={3}
            value={editForm.description}
            onChange={handleInputChange}
          />
          <TextField
            margin="dense"
            name="budget"
            label="Budget ($)"
            type="number"
            fullWidth
            value={editForm.budget}
            onChange={handleInputChange}
          />
          <TextField
            margin="dense"
            name="members"
            label="Number of Travelers"
            type="number"
            fullWidth
            value={editForm.members}
            onChange={handleInputChange}
            InputProps={{ inputProps: { min: 1 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button onClick={handleEditSave} variant="contained">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Delete Trip</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{trip.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({...snackbar, open: false})}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar({...snackbar, open: false})} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

// Helper function for activity icons
const getActivityIcon = (type) => {
  switch (type) {
    case 'flight': return <FlightTakeoff color="primary" />;
    case 'hotel': return <Hotel color="secondary" />;
    case 'food': return <Restaurant color="success" />;
    case 'sightseeing': return <Attractions color="warning" />;
    case 'shopping': return <ShoppingBag color="info" />;
    case 'entertainment': return <TheaterComedy color="error" />;
    case 'attractions': return <Museum color="info" />;
    case 'spa': return <Spa color="secondary" />;
    case 'transport': return <DirectionsBus color="warning" />;
    default: return <AccessTime color="action" />;
  }
};

export default TripDetail;