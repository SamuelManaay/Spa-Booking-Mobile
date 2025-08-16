// API Configuration
export const API_BASE_URL = 'https://serenity-spa-massage.netlify.app/.netlify/functions';

export const API_ENDPOINTS = {
  getSpaServices: `${API_BASE_URL}/getSpaServices`,
  createAppointment: `${API_BASE_URL}/create`,
  login: `${API_BASE_URL}/login`,
};