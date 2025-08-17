import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

import { AppSettingsProvider } from './src/context/AppSettingsContext';
import HomeScreen from './src/screens/HomeScreen';
import ServiceSelectionScreen from './src/screens/ServiceSelectionScreen';
import BookingScreen from './src/screens/BookingScreen';
import BookingReviewScreen from './src/screens/BookingReviewScreen';
import ConfirmationScreen from './src/screens/ConfirmationScreen';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <AppSettingsProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#9FB9C7',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 4,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
          headerBackTitleVisible: false,
          cardStyleInterpolator: ({ current, layouts }) => {
            return {
              cardStyle: {
                transform: [
                  {
                    translateX: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [layouts.screen.width, 0],
                    }),
                  },
                ],
                opacity: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1],
                }),
              },
            };
          },
        }}
      >

        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ 
            title: 'Serenity Spa',
            headerShown: false
          }}
        />
        <Stack.Screen 
          name="Services" 
          component={ServiceSelectionScreen}
          options={{ 
            title: 'Select Service',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen 
          name="Booking" 
          component={BookingScreen}
          options={{ 
            title: 'Book Appointment',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen 
          name="Confirmation" 
          component={ConfirmationScreen}
          options={{ 
            title: 'Booking Confirmed',
            headerTitleAlign: 'center',
            headerLeft: () => null,
            gestureEnabled: false
          }}
        />
        <Stack.Screen 
          name="AdminLogin" 
          component={AdminLoginScreen}
          options={{ 
            title: 'Admin Login',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen 
          name="AdminDashboard" 
          component={AdminDashboardScreen}
          options={{ 
            title: 'Dashboard',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen 
          name="BookingReview" 
          component={BookingReviewScreen}
          options={{ 
            title: 'Review Booking',
            headerTitleAlign: 'center'
          }}
        />
        </Stack.Navigator>
      </NavigationContainer>
    </AppSettingsProvider>
  );
}