import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ApiService from '../services/ApiService';

const { width } = Dimensions.get('window');

export default function BookingScreen({ route, navigation }) {
  const { selectedServices } = route.params;
  const totalPrice = selectedServices.reduce((sum, service) => sum + parseFloat(service.price), 0);
  const totalDuration = selectedServices.reduce((sum, service) => sum + parseInt(service.duration), 0);
  const [appSettings, setAppSettings] = useState({ color_theme: '#9FB9C7,#5B9CF1' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    specialRequests: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);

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

  const generateTimeSlots = (selectedDate) => {
    const slots = [];
    const now = new Date();
    const isToday = selectedDate.toDateString() === now.toDateString();
    
    if (isToday) {
      // Calculate minimum time (current time + 30 minutes)
      const minTime = new Date(now.getTime() + 30 * 60000);
      
      // Round up to next 30-minute interval
      let startHour = minTime.getHours();
      let startMinute = Math.ceil(minTime.getMinutes() / 30) * 30;
      
      if (startMinute >= 60) {
        startHour += 1;
        startMinute = 0;
      }
      
      // Generate slots from calculated start time to 10 PM
      for (let hour = startHour; hour <= 22; hour++) {
        const firstMinute = (hour === startHour) ? startMinute : 0;
        
        for (let minute = firstMinute; minute < 60; minute += 30) {
          if (hour === 22 && minute > 0) break; // Stop at 10:00 PM
          
          const timeSlot = new Date();
          timeSlot.setHours(hour, minute, 0, 0);
          
          const timeString = timeSlot.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          slots.push(timeString);
        }
      }
    } else {
      // For future dates, show full schedule 8 AM - 10 PM
      for (let hour = 8; hour <= 22; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          if (hour === 22 && minute > 0) break; // Stop at 10:00 PM
          
          const timeSlot = new Date();
          timeSlot.setHours(hour, minute, 0, 0);
          
          const timeString = timeSlot.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          slots.push(timeString);
        }
      }
    }
    
    return slots;
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { name, email, phone, date, time } = formData;
    
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter your name');
      return false;
    }
    
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return false;
    }
    
    if (!phone.trim()) {
      Alert.alert('Validation Error', 'Please enter your phone number');
      return false;
    }
    
    if (!date) {
      Alert.alert('Validation Error', 'Please select a date');
      return false;
    }
    
    if (!time) {
      Alert.alert('Validation Error', 'Please select a time');
      return false;
    }
    
    return true;
  };

  const handleBooking = () => {
    if (!validateForm()) return;

    const bookingData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      date: formData.date,
      time: formData.time,
      specialRequests: formData.specialRequests.trim(),
    };

    navigation.navigate('BookingReview', {
      bookingData,
      selectedServices
    });
  };

  const onDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      const newTimeSlots = generateTimeSlots(date);
      setAvailableTimeSlots(newTimeSlots);
      setFormData(prev => ({
        ...prev,
        date: date.toISOString().split('T')[0],
        time: '' // Reset time when date changes
      }));
    }
  };

  const getMinimumDate = () => {
    return new Date();
  };

  const getMaximumDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3); // 3 months ahead
    return maxDate;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.serviceHeader}>
        <LinearGradient
          colors={getThemeColors()}
          style={styles.serviceCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.serviceIconContainer}>
            <Ionicons name="flower" size={32} color="white" />
          </View>
          <Text style={styles.serviceName}>{selectedServices.length === 1 ? selectedServices[0].name : `${selectedServices.length} Services Selected`}</Text>
          <View style={styles.servicePriceContainer}>
            <Text style={styles.servicePrice}>${totalPrice}</Text>
            <Text style={styles.serviceDuration}>{totalDuration} minutes</Text>
          </View>
          {selectedServices.length > 1 && (
            <View style={styles.servicesList}>
              {selectedServices.map((service, index) => (
                <Text key={index} style={styles.serviceItem}>
                  • {service.name} (${service.price})
                </Text>
              ))}
            </View>
          )}
        </LinearGradient>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>Your Information</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(value) => updateFormData('name', value)}
            placeholder="Enter your full name"
            placeholderTextColor="#bdbdbd"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address *</Text>
          <TextInput
            style={styles.input}
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            placeholder="your@email.com"
            placeholderTextColor="#bdbdbd"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            value={formData.phone}
            onChangeText={(value) => updateFormData('phone', value)}
            placeholder="(555) 123-4567"
            placeholderTextColor="#bdbdbd"
            keyboardType="phone-pad"
          />
        </View>

        <Text style={styles.sectionTitle}>Select Date & Time</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Preferred Date *</Text>
          <TouchableOpacity
            style={styles.dateTimeButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar" size={20} color="#5B9CF1" />
            <Text style={styles.dateTimeText}>
              {formData.date ? 
                new Date(formData.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : 
                'Select Date'
              }
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
              minimumDate={getMinimumDate()}
              maximumDate={getMaximumDate()}
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Available Times *</Text>
          {formData.date ? (
            availableTimeSlots.length > 0 ? (
              <View style={styles.timeGrid}>
                {availableTimeSlots.map((time) => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.timeSlot,
                      formData.time === time && styles.selectedTimeSlot
                    ]}
                    onPress={() => updateFormData('time', time)}
                  >
                    <Text style={[
                      styles.timeText,
                      formData.time === time && styles.selectedTimeText
                    ]}>
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.noTimesContainer}>
                <Text style={styles.noTimesText}>No available times for today</Text>
              </View>
            )
          ) : (
            <View style={styles.noTimesContainer}>
              <Text style={styles.noTimesText}>Please select a date first</Text>
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Special Requests (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.specialRequests}
            onChangeText={(value) => updateFormData('specialRequests', value)}
            placeholder="Any special requests, allergies, or preferences..."
            placeholderTextColor="#bdbdbd"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={styles.bookButton}
          onPress={handleBooking}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={getThemeColors()}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="arrow-forward" size={24} color="white" />
            <Text style={styles.buttonText}>Review Booking</Text>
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
  serviceHeader: {
    padding: 20,
    paddingBottom: 10,
  },
  serviceCard: {
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  serviceIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  serviceName: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    marginBottom: 12,
    textAlign: 'center',
  },
  servicePriceContainer: {
    alignItems: 'center',
  },
  servicePrice: {
    fontSize: 32,
    fontWeight: '800',
    color: 'white',
    marginBottom: 4,
  },
  serviceDuration: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    fontWeight: '500',
  },
  servicesList: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  serviceItem: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
    marginBottom: 4,
  },
  form: {
    padding: 20,
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 20,
    marginTop: 15,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 10,
  },
  input: {
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 18,
    fontSize: 16,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  textArea: {
    height: 100,
  },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 18,
    marginTop: 8,
  },
  dateTimeText: {
    fontSize: 16,
    color: '#2d3748',
    marginLeft: 12,
    flex: 1,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  noTimesContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    marginTop: 8,
  },
  noTimesText: {
    fontSize: 14,
    color: '#718096',
    fontStyle: 'italic',
  },
  timeSlot: {
    padding: 14,
    margin: 6,
    backgroundColor: 'white',
    borderRadius: 12,
    minWidth: 75,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  selectedTimeSlot: {
    backgroundColor: '#5B9CF1',
    borderColor: '#5B9CF1',
  },
  timeText: {
    fontSize: 14,
    color: '#4a5568',
    fontWeight: '600',
  },
  selectedTimeText: {
    color: 'white',
  },
  bookButton: {
    marginTop: 30,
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
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
    letterSpacing: 0.5,
  },
});