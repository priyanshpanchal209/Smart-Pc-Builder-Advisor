import axios from 'axios';
import { Platform } from 'react-native';

// Base API URL for Backend Django REST Server
// For web/emulator local testing: 127.0.0.1 / localhost:8000
const API_BASE_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000/api' : 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fetch dynamic CAPTCHA from Django backend
export const fetchCaptcha = async () => {
  try {
    const response = await api.get('/auth/captcha/');
    return response.data;
  } catch (error) {
    console.error('Fetch CAPTCHA Error:', error);
    // Fallback static CAPTCHA for offline preview if server is unreachable
    return {
      captcha_key: 'offline-demo-key',
      captcha_text: '7K9P2'
    };
  }
};

// Login User with Email, Password, and CAPTCHA
export const loginUser = async (credentials) => {
  try {
    const response = await api.post('/auth/login/', credentials);
    return { success: true, data: response.data };
  } catch (error) {
    const errorMessage = error.response?.data?.error || 'Unable to connect to server. Please try again.';
    return { success: false, error: errorMessage };
  }
};

// Register User
export const registerUser = async (userData) => {
  try {
    const response = await api.post('/auth/register/', userData);
    return { success: true, data: response.data };
  } catch (error) {
    const errorMessage = error.response?.data?.error || 'Registration failed. Please check input.';
    return { success: false, error: errorMessage };
  }
};

export default api;
