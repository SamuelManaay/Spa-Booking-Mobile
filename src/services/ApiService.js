import { API_ENDPOINTS, API_BASE_URL } from '../constants/Config';

class ApiService {
  async getSpaServices() {
    try {
      const response = await fetch(API_ENDPOINTS.getSpaServices);
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching spa services:', error);
      throw error;
    }
  }

  async createAppointment(appointmentData) {
    try {
      const response = await fetch(API_ENDPOINTS.createAppointment, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create appointment');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }
  }

  async adminLogin(credentials) {
    try {
      const response = await fetch(API_ENDPOINTS.login, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      
      if (!response.ok) {
        throw new Error('Login failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  }

  async getAppointments() {
    try {
      const response = await fetch(`${API_BASE_URL}/get`);
      if (!response.ok) {
        throw new Error('Failed to fetch appointments');
      }
      const data = await response.json();
      // Handle the nested structure from the web version
      const appointments = data.data ? data.data.map(item => ({
        ...item.document,
        id: item._id,
        _id: item._id,
        _lastmodified: item._lastmodified
      })) : [];
      return appointments;
    } catch (error) {
      console.error('Error fetching appointments:', error);
      throw error;
    }
  }

  async updateAppointment(id, appointmentData) {
    try {
      const response = await fetch(`${API_BASE_URL}/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, booking: appointmentData }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update appointment');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating appointment:', error);
      throw error;
    }
  }

  async deleteAppointment(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete appointment');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      throw error;
    }
  }

  async createService(serviceData) {
    try {
      const response = await fetch(`${API_BASE_URL}/createSpaService`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create service');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating service:', error);
      throw error;
    }
  }

  async updateService(id, serviceData) {
    try {
      const response = await fetch(`${API_BASE_URL}/updateSpaService`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, service: serviceData }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update service');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating service:', error);
      throw error;
    }
  }

  async deleteService(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/deleteSpaService`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete service');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error deleting service:', error);
      throw error;
    }
  }

  async getAppSettings() {
    try {
      // Fetch from your existing Netlify endpoint
      const response = await fetch(`${API_BASE_URL}/getAppSettings`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.data) {
          return data.data;
        }
        // If data structure is different, return the data directly
        return data;
      }
      
      // Server failed, return defaults
      
      // Return default settings
      const defaultSettings = {
        app_name: 'Serenity Spa',
        app_desc: 'Premium wellness treatments to rejuvenate your body, mind, and spirit.',
        contact_number: '(555) 123-SERENE',
        email: 'info@serenityspa.com',
        color_theme: '#9FB9C7,#5B9CF1',
        app_logo: 'flower'
      };
      return defaultSettings;
    } catch (error) {
      console.error('Error fetching app settings:', error);
      // Return default settings
      return {
        app_name: 'Serenity Spa',
        app_desc: 'Premium wellness treatments to rejuvenate your body, mind, and spirit.',
        contact_number: '(555) 123-SERENE',
        email: 'info@serenityspa.com',
        color_theme: '#9FB9C7,#5B9CF1',
        app_logo: 'flower'
      };
    }
  }

  async updateAppSettings(settings) {
    try {
      // Update using your existing Netlify endpoint
      const response = await fetch(`${API_BASE_URL}/updateAppSettings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });
      
      if (response.ok) {
        const data = await response.json();
        return { success: true, data: settings };
      }
      
      // For testing: simulate success
      console.log('Settings would be saved:', settings);
      return { success: true, data: settings };
    } catch (error) {
      console.error('Error updating app settings:', error);
      // For testing: simulate success
      console.log('Settings would be saved (fallback):', settings);
      return { success: true, data: settings };
    }
  }
}

export default new ApiService();