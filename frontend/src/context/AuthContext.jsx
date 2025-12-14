import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';

// Create context with undefined default to help catch usage outside provider
const AuthContext = createContext(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const response = await axios.get('/api/auth/me');
      setUser(response.data.user);
    } catch (error) {
      // Silently fail - user might not be logged in
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      if (error.response?.status !== 401) {
        console.error('Error fetching user:', error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  };

  const signup = async (name, email, password, role) => {
    try {
      // Validate inputs before sending
      if (!name || !name.trim()) {
        return {
          success: false,
          message: 'Please provide your full name',
        };
      }
      if (!email || !email.trim()) {
        return {
          success: false,
          message: 'Please provide your email address',
        };
      }
      if (!password || password.length < 6) {
        return {
          success: false,
          message: 'Password must be at least 6 characters',
        };
      }

      // Normalize role - ensure it's either 'user' or 'trainer'
      let normalizedRole = 'user'; // default
      if (role) {
        const roleStr = typeof role === 'string' ? role.trim().toLowerCase() : String(role).trim().toLowerCase();
        if (roleStr === 'trainer') {
          normalizedRole = 'trainer';
        } else {
          normalizedRole = 'user';
        }
      }
      
      // Trim inputs before sending (don't trim password)
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password, // Don't trim password
        role: normalizedRole,
      };

      // Log payload for debugging (remove password from log)
      console.log('Sending signup payload:', { ...payload, password: '***' });
      console.log('Payload type:', typeof payload);
      console.log('Payload keys:', Object.keys(payload));

      // Send request - ensure proper JSON serialization
      const response = await axios.post('/api/auth/signup', payload, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      // Check if response is successful
      if (response.status >= 200 && response.status < 300) {
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(user);
        return { success: true };
      } else {
        // Handle non-2xx responses
        const errorData = response.data || {};
        const errorMessage = errorData.message || errorData.error || 'Signup failed';
        return {
          success: false,
          message: errorMessage,
        };
      }
    } catch (error) {
      // Enhanced error logging
      const errorDetails = {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        request: error.request ? 'Request was made but no response received' : undefined,
      };
      console.error('Signup error details:', errorDetails);
      
      if (error.response) {
        // Server responded with error - handle both 'message' and 'error' fields
        const errorData = error.response.data || {};
        const errorMessage = errorData.message || errorData.error || `Signup failed: ${error.response.status}`;
        
        // Log the actual error response for debugging
        console.error('Server error response:', errorData);
        
        return {
          success: false,
          message: errorMessage,
        };
      } else if (error.request) {
        // Request made but no response (server not running)
        console.error('No response from server. Is the backend running?');
        return {
          success: false,
          message: 'Cannot connect to server. Please make sure the backend is running on port 5000.',
        };
      } else {
        // Error setting up request
        console.error('Error setting up request:', error.message);
        return {
          success: false,
          message: error.message || 'Signup failed',
        };
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    isTrainer: user?.role === 'trainer',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

