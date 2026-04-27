import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';

const TripsContext = createContext();

export const useTrips = () => useContext(TripsContext);

export const TripsProvider = ({ children }) => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load user-specific trips from API
  useEffect(() => {
    if (user) {
      loadUserTrips();
    } else {
      setTrips([]);
      setLoading(false);
    }
  }, [user]);

  const loadUserTrips = async () => {
    setLoading(true);
    try {
      console.log('Loading trips from API...');
      const response = await apiService.trips.getAll();
      
      if (response.data.success) {
        setTrips(response.data.trips);
      }
    } catch (error) {
      console.error('Error loading trips:', error);
      if (error.response?.status === 401) {
        // Token expired, will redirect to login
      } else {
        toast.error('Failed to load trips');
      }
    } finally {
      setLoading(false);
    }
  };

  // Create new trip
  const createTrip = async (tripData) => {
    if (!user) {
      toast.error('Please login to create a trip');
      return null;
    }

    try {
      console.log('Creating trip:', tripData);
      
      // Send to API
      const response = await apiService.trips.create(tripData);
      
      console.log('Create trip response:', response.data);

      if (response.data.success) {
        const newTrip = response.data.trip;
        
        // Update local state
        setTrips(prevTrips => [newTrip, ...prevTrips]);
        
        toast.success('Trip created successfully!');
        return newTrip;
      } else {
        toast.error('Failed to create trip');
        return null;
      }
    } catch (error) {
      console.error('Error creating trip:', error);
      
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
      } else {
        toast.error(error.response?.data?.error || 'Failed to create trip');
      }
      return null;
    }
  };

  // Get trip by ID
  const getTripById = (id) => {
    return trips.find(trip => trip._id === id || trip.id === id);
  };

  // Update trip
  const updateTrip = async (id, updatedData) => {
    try {
      const response = await apiService.trips.update(id, updatedData);
      
      if (response.data.success) {
        setTrips(prev => 
          prev.map(trip => 
            (trip._id === id || trip.id === id) ? response.data.trip : trip
          )
        );
        toast.success('Trip updated successfully');
        return true;
      }
    } catch (error) {
      console.error('Error updating trip:', error);
      toast.error('Failed to update trip');
      return false;
    }
  };

  // Delete trip
  const deleteTrip = async (id) => {
    try {
      const response = await apiService.trips.delete(id);
      
      if (response.data.success) {
        setTrips(prev => prev.filter(trip => trip._id !== id && trip.id !== id));
        toast.success('Trip deleted successfully');
        return true;
      }
    } catch (error) {
      console.error('Error deleting trip:', error);
      toast.error('Failed to delete trip');
      return false;
    }
  };

  // Get user stats
  const getUserStats = useCallback(() => {
    if (!user || trips.length === 0) {
      return {
        totalTrips: 0,
        upcomingTrips: 0,
        totalSpent: 0,
        tripMates: 0
      };
    }

    const now = new Date();
    const upcoming = trips.filter(trip => {
      const tripDate = trip.startDate ? new Date(trip.startDate) : null;
      return tripDate && tripDate > now;
    });
    
    const totalSpent = trips.reduce((sum, trip) => {
      const budget = parseFloat(trip.budget) || 0;
      return sum + budget;
    }, 0);
    
    const totalMates = trips.reduce((sum, trip) => {
      const members = parseInt(trip.members) || 1;
      return sum + members;
    }, 0);

    return {
      totalTrips: trips.length,
      upcomingTrips: upcoming.length,
      totalSpent: totalSpent,
      tripMates: totalMates
    };
  }, [trips, user]);

  // Get upcoming trips
  const getUpcomingTrips = useCallback(() => {
    if (!user) return [];
    
    const now = new Date();
    return trips
      .filter(trip => {
        const tripDate = trip.startDate ? new Date(trip.startDate) : null;
        return tripDate && tripDate > now;
      })
      .sort((a, b) => {
        const dateA = a.startDate ? new Date(a.startDate) : new Date();
        const dateB = b.startDate ? new Date(b.startDate) : new Date();
        return dateA - dateB;
      })
      .slice(0, 3);
  }, [trips, user]);

  const value = {
    trips,
    loading,
    createTrip,
    getTripById,
    updateTrip,
    deleteTrip,
    getUserStats,
    getUpcomingTrips,
    stats: getUserStats(),
    upcomingTrips: getUpcomingTrips(),
    refreshTrips: loadUserTrips
  };

  return (
    <TripsContext.Provider value={value}>
      {children}
    </TripsContext.Provider>
  );
};