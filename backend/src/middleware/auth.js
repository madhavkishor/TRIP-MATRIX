const jwt = require('jsonwebtoken');

/**
 * Authentication middleware
 * Verifies JWT token from Authorization header
 */
const auth = (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    console.log('Auth Header:', authHeader); // Debug log

    // Check if no token
    if (!authHeader) {
      console.log('No token provided');
      return res.status(401).json({ 
        success: false,
        error: 'No token, authorization denied' 
      });
    }

    // Check if token format is correct (Bearer token)
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      console.log('Invalid token format');
      return res.status(401).json({ 
        success: false,
        error: 'Token format is invalid. Use: Bearer [token]' 
      });
    }

    const token = parts[1];
    
    if (!token) {
      console.log('Token is empty');
      return res.status(401).json({ 
        success: false,
        error: 'Token is empty' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    console.log('Token verified for user:', decoded.userId); // Debug log
    
    // Add user ID to request object
    req.userId = decoded.userId;
    req.user = decoded;
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    
    // Handle specific JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        error: 'Invalid token' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        error: 'Token has expired' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Server error during authentication' 
    });
  }
};

module.exports = auth;