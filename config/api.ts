// API Configuration
// For React Native development, use your computer's IP address instead of localhost
// You can find your IP with: ifconfig en0 | grep "inet " | awk '{print $2}' (Mac)

export const API_CONFIG = {
  // Development - use your computer's IP address
  BASE_URL: 'http://192.168.1.223:3001',
  
  // Alternative configurations:
  // BASE_URL: 'http://localhost:3001', // For web development
  // BASE_URL: 'http://10.0.2.2:3001', // For Android emulator
  // BASE_URL: 'https://your-production-api.com', // For production
  
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
  },
};

// Instructions for finding your IP address:
// Mac: ifconfig en0 | grep "inet " | awk '{print $2}'
// Windows: ipconfig | findstr "IPv4"
// Linux: hostname -I | awk '{print $1}'
