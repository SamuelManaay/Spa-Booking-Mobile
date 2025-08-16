import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ApiService from '../services/ApiService';


export default function ConfirmationScreen({ route, navigation }) {
  const { appointmentData } = route.params;
  const [appSettings, setAppSettings] = useState({ color_theme: '#9FB9C7,#5B9CF1' });

  useEffect(() => {
    loadAppSettings();
  }, []);

  const loadAppSettings = async () => {
    try {
      const data = await ApiService.getAppSettings();
      setAppSettings(data);
    } catch (error) {
      console.log('Using default settings');
    }
  };

  const getThemeColors = () => {
    return appSettings.color_theme ? appSettings.color_theme.split(',') : ['#9FB9C7', '#5B9CF1'];
  };

  const formatDateTime = (datetime) => {
    const [date, time] = datetime.split(' ');
    const dateObj = new Date(date + 'T' + time);
    
    return {
      date: dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: dateObj.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    };
  };

  const { date, time } = formatDateTime(appointmentData.datetime);

  const handleBackToHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  const handleBookAnother = () => {
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Home' },
        { name: 'Services' }
      ],
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#48bb78', '#38a169']}
        style={styles.header}
      >
        <View style={styles.successIconContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={50} color="white" />
          </View>
        </View>
        <Text style={styles.title}>Booking Confirmed!</Text>
        <Text style={styles.subtitle}>Your appointment has been successfully scheduled</Text>
      </LinearGradient>

      <View style={styles.appointmentCard}>
        <LinearGradient
          colors={getThemeColors()}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.cardTitle}>Appointment Details</Text>
          
          <View style={styles.detailRow}>
            <Ionicons name="person" size={20} color="white" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Name</Text>
              <Text style={styles.detailValue}>{appointmentData.name}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="mail" size={20} color="white" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Email</Text>
              <Text style={styles.detailValue}>{appointmentData.email}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="call" size={20} color="white" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Phone</Text>
              <Text style={styles.detailValue}>{appointmentData.contact_number}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="flower" size={20} color="white" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Service</Text>
              <Text style={styles.detailValue}>{appointmentData.service}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="calendar" size={20} color="white" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>{date}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time" size={20} color="white" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Time</Text>
              <Text style={styles.detailValue}>{time}</Text>
            </View>
          </View>

          {appointmentData.services && (
            <>
              <View style={styles.detailRow}>
                <Ionicons name="pricetag" size={20} color="white" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Total Price</Text>
                  <Text style={styles.detailValue}>${appointmentData.services.reduce((sum, s) => sum + parseFloat(s.price), 0)}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="hourglass" size={20} color="white" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Total Duration</Text>
                  <Text style={styles.detailValue}>{appointmentData.services.reduce((sum, s) => sum + parseInt(s.duration), 0)} minutes</Text>
                </View>
              </View>
            </>
          )}

          {appointmentData.request && (
            <View style={styles.detailRow}>
              <Ionicons name="document-text" size={20} color="white" />
              <View style={styles.detailText}>
                <Text style={styles.detailLabel}>Special Requests</Text>
                <Text style={styles.detailValue}>{appointmentData.request}</Text>
              </View>
            </View>
          )}
        </LinearGradient>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="information-circle" size={24} color="#9FB9C7" />
        <View style={styles.infoText}>
          <Text style={styles.infoTitle}>What's Next?</Text>
          <Text style={styles.infoDescription}>
            You will receive a confirmation email shortly. Please arrive 15 minutes early for your appointment.
          </Text>
        </View>
      </View>

      <View style={styles.contactCard}>
        <Text style={styles.contactTitle}>Need to make changes?</Text>
        <Text style={styles.contactText}>
          (555) 123-SERENE{"\n"}info@serenityspa.com
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleBookAnother}
        >
          <Text style={styles.secondaryButtonText}>Book Another Service</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleBackToHome}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={getThemeColors()}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.primaryButtonText}>Back to Home</Text>
            <Ionicons name="home" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 30,
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: 'white',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
    lineHeight: 22,
  },
  appointmentCard: {
    margin: 20,
    marginTop: -30,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  cardGradient: {
    padding: 30,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: 'white',
    marginBottom: 24,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 16,
    borderRadius: 12,
  },
  detailText: {
    marginLeft: 16,
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    color: 'white',
    opacity: 0.8,
    marginBottom: 4,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  infoCard: {
    flexDirection: 'row',
    margin: 20,
    padding: 24,
    backgroundColor: 'white',
    borderRadius: 20,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoText: {
    marginLeft: 15,
    flex: 1,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 15,
    color: '#4a5568',
    lineHeight: 22,
  },
  contactCard: {
    margin: 20,
    padding: 24,
    backgroundColor: 'white',
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 13,
    color: '#4a5568',
    textAlign: 'center',
    lineHeight: 18,
  },
  buttonContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  secondaryButton: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#9FB9C7',
    marginBottom: 16,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9FB9C7',
  },
  primaryButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    marginRight: 12,
    letterSpacing: 0.5,
  },
});