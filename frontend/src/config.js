const config = {
  // API URL for different environments
  API_BASE_URL: process.env.NODE_ENV === 'production' 
    ? process.env.REACT_APP_API_URL || 'https://your-backend-url.onrender.com'
    : 'http://localhost:5000',
  
  // Other configuration options
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  SUPPORTED_FILE_TYPES: ['application/pdf'],
};

export default config;
