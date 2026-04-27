import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  IconButton,
} from '@mui/material';
import {
  Edit,
  Delete,
  Place,
  CalendarToday,
  AttachMoney,
} from '@mui/icons-material';
import { format } from 'date-fns';

const TripCard = ({ trip, onEdit, onDelete }) => {
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'MMM dd, yyyy');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planning': return 'default';
      case 'ongoing': return 'success';
      case 'completed': return 'primary';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  return (
    <Card sx={{ height: '100%', position: 'relative' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            {trip.title}
          </Typography>
          <Chip
            label={trip.status}
            size="small"
            color={getStatusColor(trip.status)}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Place sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            {trip.destination}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <CalendarToday sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
          </Typography>
        </Box>

        {trip.budget && (
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <AttachMoney sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              Budget: ${parseFloat(trip.budget).toLocaleString()}
            </Typography>
          </Box>
        )}

        {trip.notes && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {trip.notes.length > 100 ? `${trip.notes.substring(0, 100)}...` : trip.notes}
          </Typography>
        )}

        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
          <Chip
            label={trip.travel_type}
            size="small"
            variant="outlined"
          />
        </Box>
      </CardContent>

      <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 0.5 }}>
        <IconButton
          size="small"
          onClick={() => onEdit(trip)}
          aria-label="edit trip"
        >
          <Edit fontSize="small" />
        </IconButton>
        <IconButton
          size="small"
          onClick={() => onDelete(trip.id)}
          aria-label="delete trip"
        >
          <Delete fontSize="small" />
        </IconButton>
      </Box>
    </Card>
  );
};

export default TripCard;