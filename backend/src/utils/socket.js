const socketIO = require('socket.io');

class SocketManager {
  constructor(server) {
    this.io = socketIO(server, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
        methods: ['GET', 'POST']
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000
    });

    this.connectedUsers = new Map(); // userId -> socketId[]
    this.userRooms = new Map(); // userId -> roomIds
    
    this.initialize();
  }

  initialize() {
    this.io.on('connection', (socket) => {
      console.log(`⚡ New socket connection: ${socket.id}`);

      // User authentication and room joining
      socket.on('authenticate', (userId) => {
        this.handleAuthentication(socket, userId);
      });

      // Join trip room
      socket.on('join-trip', (tripId) => {
        this.joinTripRoom(socket, tripId);
      });

      // Leave trip room
      socket.on('leave-trip', (tripId) => {
        this.leaveTripRoom(socket, tripId);
      });

      // Trip updates
      socket.on('trip-update', (data) => {
        this.handleTripUpdate(socket, data);
      });

      // Chat messages
      socket.on('send-message', (data) => {
        this.handleChatMessage(socket, data);
      });

      // Activity updates
      socket.on('activity-update', (data) => {
        this.handleActivityUpdate(socket, data);
      });

      // Expense updates
      socket.on('expense-update', (data) => {
        this.handleExpenseUpdate(socket, data);
      });

      // Typing indicators
      socket.on('typing', (data) => {
        this.handleTyping(socket, data);
      });

      // Online status
      socket.on('presence', (data) => {
        this.handlePresence(socket, data);
      });

      // Disconnect
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });

      // Error handling
      socket.on('error', (error) => {
        console.error('Socket error:', error);
      });
    });
  }

  /**
   * Handle user authentication
   */
  handleAuthentication(socket, userId) {
    if (!userId) {
      socket.emit('error', { message: 'User ID required' });
      return;
    }

    // Store user-socket mapping
    if (!this.connectedUsers.has(userId)) {
      this.connectedUsers.set(userId, []);
    }
    
    const userSockets = this.connectedUsers.get(userId);
    if (!userSockets.includes(socket.id)) {
      userSockets.push(socket.id);
    }

    // Join user's personal room
    const userRoom = `user-${userId}`;
    socket.join(userRoom);
    
    if (!this.userRooms.has(userId)) {
      this.userRooms.set(userId, []);
    }
    
    const userRooms = this.userRooms.get(userId);
    if (!userRooms.includes(userRoom)) {
      userRooms.push(userRoom);
    }

    // Notify user about successful connection
    socket.emit('authenticated', {
      userId,
      socketId: socket.id,
      timestamp: new Date().toISOString()
    });

    // Notify others in user's trips that user is online
    this.notifyUserPresence(userId, true);

    console.log(`User ${userId} authenticated on socket ${socket.id}`);
  }

  /**
   * Join trip room
   */
  joinTripRoom(socket, tripId) {
    if (!tripId) {
      socket.emit('error', { message: 'Trip ID required' });
      return;
    }

    const room = `trip-${tripId}`;
    socket.join(room);

    // Store room in user's rooms
    const userId = this.getUserIdFromSocket(socket);
    if (userId) {
      const userRooms = this.userRooms.get(userId) || [];
      if (!userRooms.includes(room)) {
        userRooms.push(room);
        this.userRooms.set(userId, userRooms);
      }
    }

    socket.emit('joined-trip', {
      tripId,
      room,
      timestamp: new Date().toISOString()
    });

    console.log(`Socket ${socket.id} joined trip room: ${room}`);
  }

  /**
   * Leave trip room
   */
  leaveTripRoom(socket, tripId) {
    const room = `trip-${tripId}`;
    socket.leave(room);

    // Remove room from user's rooms
    const userId = this.getUserIdFromSocket(socket);
    if (userId) {
      const userRooms = this.userRooms.get(userId) || [];
      const index = userRooms.indexOf(room);
      if (index > -1) {
        userRooms.splice(index, 1);
        this.userRooms.set(userId, userRooms);
      }
    }

    socket.emit('left-trip', {
      tripId,
      room,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Handle trip updates
   */
  handleTripUpdate(socket, data) {
    const { tripId, update, type = 'trip_updated' } = data;
    
    if (!tripId) {
      socket.emit('error', { message: 'Trip ID required' });
      return;
    }

    const userId = this.getUserIdFromSocket(socket);
    if (!userId) {
      socket.emit('error', { message: 'Authentication required' });
      return;
    }

    const notification = {
      type,
      tripId,
      update,
      updatedBy: userId,
      timestamp: new Date().toISOString(),
      socketId: socket.id
    };

    // Broadcast to trip room
    this.io.to(`trip-${tripId}`).emit('trip-updated', notification);

    console.log(`Trip ${tripId} updated by user ${userId}`);
  }

  /**
   * Handle chat messages
   */
  async handleChatMessage(socket, data) {
    const { tripId, message, type = 'text' } = data;
    
    if (!tripId || !message) {
      socket.emit('error', { message: 'Trip ID and message required' });
      return;
    }

    const userId = this.getUserIdFromSocket(socket);
    if (!userId) {
      socket.emit('error', { message: 'Authentication required' });
      return;
    }

    const chatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user: userId,
      message: message.trim(),
      type,
      timestamp: new Date().toISOString(),
      socketId: socket.id
    };

    // Broadcast to trip room
    this.io.to(`trip-${tripId}`).emit('new-message', chatMessage);

    // Store message in database (would be done via API call)
    try {
      // In a real implementation, save to database via API
      // await this.saveChatMessage(tripId, chatMessage);
    } catch (error) {
      console.error('Failed to save chat message:', error);
    }

    console.log(`New message in trip ${tripId} from user ${userId}`);
  }

  /**
   * Handle activity updates
   */
  handleActivityUpdate(socket, data) {
    const { tripId, activity, type = 'activity_updated' } = data;
    
    if (!tripId || !activity) {
      socket.emit('error', { message: 'Trip ID and activity required' });
      return;
    }

    const userId = this.getUserIdFromSocket(socket);
    if (!userId) {
      socket.emit('error', { message: 'Authentication required' });
      return;
    }

    const notification = {
      type,
      tripId,
      activity,
      updatedBy: userId,
      timestamp: new Date().toISOString()
    };

    this.io.to(`trip-${tripId}`).emit('activity-updated', notification);
  }

  /**
   * Handle expense updates
   */
  handleExpenseUpdate(socket, data) {
    const { tripId, expense, type = 'expense_updated' } = data;
    
    if (!tripId || !expense) {
      socket.emit('error', { message: 'Trip ID and expense required' });
      return;
    }

    const userId = this.getUserIdFromSocket(socket);
    if (!userId) {
      socket.emit('error', { message: 'Authentication required' });
      return;
    }

    const notification = {
      type,
      tripId,
      expense,
      updatedBy: userId,
      timestamp: new Date().toISOString()
    };

    this.io.to(`trip-${tripId}`).emit('expense-updated', notification);
  }

  /**
   * Handle typing indicators
   */
  handleTyping(socket, data) {
    const { tripId, isTyping } = data;
    
    if (!tripId) {
      return;
    }

    const userId = this.getUserIdFromSocket(socket);
    if (!userId) {
      return;
    }

    const typingEvent = {
      type: 'typing',
      tripId,
      userId,
      isTyping,
      timestamp: new Date().toISOString()
    };

    // Broadcast to trip room except sender
    socket.to(`trip-${tripId}`).emit('user-typing', typingEvent);
  }

  /**
   * Handle user presence
   */
  handlePresence(socket, data) {
    const { status = 'online', lastSeen } = data;
    const userId = this.getUserIdFromSocket(socket);
    
    if (!userId) {
      return;
    }

    const presenceEvent = {
      type: 'presence',
      userId,
      status,
      lastSeen: lastSeen || new Date().toISOString(),
      socketId: socket.id
    };

    // Notify all rooms the user is in
    const userRooms = this.userRooms.get(userId) || [];
    userRooms.forEach(room => {
      if (room !== `user-${userId}`) { // Don't send to user's own room
        socket.to(room).emit('user-presence', presenceEvent);
      }
    });
  }

  /**
   * Handle disconnection
   */
  handleDisconnect(socket) {
    const userId = this.getUserIdFromSocket(socket);
    
    if (userId) {
      // Remove socket from connected users
      const userSockets = this.connectedUsers.get(userId) || [];
      const socketIndex = userSockets.indexOf(socket.id);
      
      if (socketIndex > -1) {
        userSockets.splice(socketIndex, 1);
        
        if (userSockets.length === 0) {
          this.connectedUsers.delete(userId);
          
          // Notify that user went offline
          this.notifyUserPresence(userId, false);
          
          // Clean up user rooms
          this.userRooms.delete(userId);
        } else {
          this.connectedUsers.set(userId, userSockets);
        }
      }
    }

    console.log(`Socket disconnected: ${socket.id}`);
  }

  /**
   * Notify user presence changes
   */
  notifyUserPresence(userId, isOnline) {
    const presenceEvent = {
      type: 'presence',
      userId,
      status: isOnline ? 'online' : 'offline',
      timestamp: new Date().toISOString()
    };

    // Get all rooms user is in
    const userRooms = this.userRooms.get(userId) || [];
    
    userRooms.forEach(room => {
      if (room !== `user-${userId}`) { // Don't send to user's own room
        this.io.to(room).emit('user-presence', presenceEvent);
      }
    });
  }

  /**
   * Get user ID from socket
   */
  getUserIdFromSocket(socket) {
    // This would typically come from socket authentication
    // For now, we'll check the rooms the socket is in
    const rooms = Array.from(socket.rooms);
    
    for (const room of rooms) {
      if (room.startsWith('user-')) {
        return room.replace('user-', '');
      }
    }
    
    return null;
  }

  /**
   * Get online users in a trip
   */
  getOnlineUsersInTrip(tripId) {
    const room = `trip-${tripId}`;
    const socketsInRoom = this.io.sockets.adapter.rooms.get(room);
    
    if (!socketsInRoom) {
      return [];
    }

    const onlineUsers = new Set();
    
    socketsInRoom.forEach(socketId => {
      const socket = this.io.sockets.sockets.get(socketId);
      if (socket) {
        const userId = this.getUserIdFromSocket(socket);
        if (userId) {
          onlineUsers.add(userId);
        }
      }
    });

    return Array.from(onlineUsers);
  }

  /**
   * Send notification to user
   */
  sendToUser(userId, event, data) {
    const userSockets = this.connectedUsers.get(userId);
    
    if (userSockets && userSockets.length > 0) {
      userSockets.forEach(socketId => {
        const socket = this.io.sockets.sockets.get(socketId);
        if (socket) {
          socket.emit(event, data);
        }
      });
    }
  }

  /**
   * Broadcast to trip room
   */
  broadcastToTrip(tripId, event, data) {
    this.io.to(`trip-${tripId}`).emit(event, data);
  }

  /**
   * Get connection stats
   */
  getStats() {
    return {
      totalConnections: this.io.engine.clientsCount,
      connectedUsers: this.connectedUsers.size,
      rooms: this.io.sockets.adapter.rooms.size
    };
  }
}

module.exports = SocketManager;