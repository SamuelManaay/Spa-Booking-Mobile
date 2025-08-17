import React, { createContext, useContext, useState, useEffect } from 'react';
import ApiService from '../services/ApiService';
import LoadingScreen from '../screens/LoadingScreen';

const AppSettingsContext = createContext();

export const useAppSettings = () => {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error('useAppSettings must be used within AppSettingsProvider');
  }
  return context;
};

export const AppSettingsProvider = ({ children }) => {
  const [appSettings, setAppSettings] = useState({
    app_name: 'Serenity Spa',
    app_desc: 'Premium wellness treatments to rejuvenate your body, mind, and spirit.',
    contact_number: '(555) 123-SERENE',
    email: 'info@serenityspa.com',
    color_theme: '#9FB9C7,#5B9CF1',
    app_logo: 'flower'
  });
  const [loading, setLoading] = useState(true);
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    loadAppSettings();
  }, []);

  const loadAppSettings = async () => {
    try {
      const data = await ApiService.getAppSettings();
      setAppSettings(data);
    } catch (error) {
      console.log('Using default app settings');
    } finally {
      setLoading(false);
    }
  };

  const updateAppSettings = (newSettings) => {
    setAppSettings(newSettings);
  };

  const getThemeColors = () => {
    return appSettings.color_theme ? appSettings.color_theme.split(',') : ['#9FB9C7', '#5B9CF1'];
  };

  const handleLoadComplete = () => {
    setShowLoading(false);
  };

  if (showLoading || loading) {
    return <LoadingScreen onLoadComplete={handleLoadComplete} />;
  }

  return (
    <AppSettingsContext.Provider value={{
      appSettings,
      loading,
      updateAppSettings,
      getThemeColors,
      refreshSettings: loadAppSettings
    }}>
      {children}
    </AppSettingsContext.Provider>
  );
};