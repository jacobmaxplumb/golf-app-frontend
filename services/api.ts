import { API_CONFIG } from '@/config/api';
import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// Request interceptor for logging (production-safe)
api.interceptors.request.use(
  (config) => {
    // Only log in development, never log sensitive data
    if (__DEV__) {
      console.log(`Making ${config.method?.toUpperCase()} request to: ${config.url}`);
    }
    return config;
  },
  (error) => {
    // Don't log error details in production
    if (__DEV__) {
      console.error('Request error:', error);
    }
    return Promise.reject(error);
  }
);

// Response interceptor for error handling (production-safe)
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Don't log sensitive error details in production
    if (__DEV__) {
      console.error('Response error:', error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

// API service functions
export const apiService = {
  // User authentication
  async login(email: string, password: string) {
    try {
      const response = await api.get('/users');
      const users = response.data;
      const user = users.find((u: any) => u.email === email && u.password === password);
      return user;
    } catch (error: any) {
      // Don't log sensitive login details
      if (__DEV__) {
        console.error('Login error details:', error);
      }
      if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
        throw new Error('Cannot connect to server. Please make sure the backend is running.');
      }
      throw new Error('Failed to login: ' + (error.response?.data?.message || error.message));
    }
  },

  async register(userData: { name: string; email: string; password: string }) {
    try {
      const response = await api.post('/users', {
        ...userData,
        createdAt: new Date().toISOString(),
      });
      return response.data;
    } catch (error: any) {
      // Don't log sensitive registration details
      if (__DEV__) {
        console.error('Registration error details:', error);
      }
      if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
        throw new Error('Cannot connect to server. Please make sure the backend is running.');
      }
      throw new Error('Failed to register: ' + (error.response?.data?.message || error.message));
    }
  },

  // Golf courses
  async getGolfCourses() {
    try {
      const response = await api.get('/golfCourses');
      return response.data;
    } catch (error) {
      throw new Error('Failed to load golf courses');
    }
  },

  async getGolfCourse(courseId: number) {
    try {
      const response = await api.get(`/golfCourses/${courseId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to load golf course');
    }
  },

  // Games
  async getUserGames(userId: number) {
    try {
      const response = await api.get(`/games?userId=${userId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to load games');
    }
  },

  async createGame(gameData: any) {
    try {
      const response = await api.post('/games', gameData);
      return response.data;
    } catch (error) {
      throw new Error('Failed to save game');
    }
  },

  async deleteGame(gameId: number) {
    try {
      const response = await api.delete(`/games/${gameId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to delete game');
    }
  },

  // User stats
  async getUserStats(userId: number) {
    try {
      const response = await api.get(`/userStats?userId=${userId}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to load user stats');
    }
  },
};

export default api;
