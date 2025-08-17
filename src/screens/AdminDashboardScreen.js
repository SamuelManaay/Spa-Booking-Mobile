import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  ScrollView,
  Switch,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppSettings } from '../context/AppSettingsContext';
import ApiService from '../services/ApiService';

export default function AdminDashboardScreen({ navigation }) {
  const { appSettings, getThemeColors, updateAppSettings } = useAppSettings();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments');
  const [showTodayModal, setShowTodayModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingSettings, setEditingSettings] = useState(null);
  const [upcomingNotification, setUpcomingNotification] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    loadAppointments();
    loadServices();
    const interval = setInterval(checkUpcomingBookings, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (appointments.length > 0) {
      checkUpcomingBookings();
    }
  }, [appointments]);

  const loadAppointments = async () => {
    try {
      const data = await ApiService.getAppointments();
      setAppointments(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const loadServices = async () => {
    try {
      const data = await ApiService.getSpaServices();
      setServices(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load services');
    }
  };



  const getTodayBookings = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return appointments.filter(booking => {
      const bookingDate = new Date(booking.datetime.split(' ')[0]);
      bookingDate.setHours(0, 0, 0, 0);
      return bookingDate.getTime() === today.getTime();
    });
  };

  const checkUpcomingBookings = () => {
    const now = new Date();
    const todayBookings = getTodayBookings();
    
    const upcomingBookings = todayBookings.filter(booking => {
      const bookingTime = new Date(booking.datetime);
      const timeDiff = bookingTime - now;
      return timeDiff > 0 && timeDiff <= 3600000; // Within 1 hour
    }).sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

    if (upcomingBookings.length > 0) {
      const nextBooking = upcomingBookings[0];
      const bookingTime = new Date(nextBooking.datetime);
      const minutesUntil = Math.floor((bookingTime - now) / (1000 * 60));
      
      setUpcomingNotification({
        booking: nextBooking,
        minutesUntil
      });
    } else {
      setUpcomingNotification(null);
    }
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setShowEditModal(true);
  };

  const handleDeleteAppointment = async (id) => {
    Alert.alert(
      'Delete Appointment',
      'Are you sure you want to delete this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await ApiService.deleteAppointment(id);
              loadAppointments();
              Alert.alert('Success', 'Appointment deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete appointment');
            }
          }
        }
      ]
    );
  };

  const handleSaveAppointment = async () => {
    try {
      await ApiService.updateAppointment(editingAppointment.id, editingAppointment);
      setShowEditModal(false);
      setEditingAppointment(null);
      loadAppointments();
      Alert.alert('Success', 'Appointment updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update appointment');
    }
  };

  const handleServiceAction = async (action, service = null) => {
    if (action === 'create') {
      setEditingService({ name: '', duration: '', price: '', description: '', benefits: '', procedure: '', icon: 'flower', active: true });
    } else if (action === 'edit') {
      setEditingService(service);
    } else if (action === 'delete') {
      Alert.alert(
        'Delete Service',
        'Are you sure you want to delete this service?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await ApiService.deleteService(service.id);
                loadServices();
                Alert.alert('Success', 'Service deleted successfully');
              } catch (error) {
                Alert.alert('Error', 'Failed to delete service');
              }
            }
          }
        ]
      );
      return;
    }
    setShowServiceModal(true);
  };

  const handleSettingsAction = () => {
    setEditingSettings(appSettings);
    setShowSettingsModal(true);
  };

  const handleSaveSettings = async () => {
    try {
      await ApiService.updateAppSettings(editingSettings);
      updateAppSettings(editingSettings);
      setShowSettingsModal(false);
      setEditingSettings(null);
      Alert.alert('Success', 'App settings updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update app settings');
    }
  };

  const handleSaveService = async () => {
    try {
      if (editingService.id) {
        await ApiService.updateService(editingService.id, editingService);
      } else {
        await ApiService.createService(editingService);
      }
      setShowServiceModal(false);
      setEditingService(null);
      loadServices();
      Alert.alert('Success', `Service ${editingService.id ? 'updated' : 'created'} successfully`);
    } catch (error) {
      Alert.alert('Error', `Failed to ${editingService.id ? 'update' : 'create'} service`);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: () => navigation.navigate('Home') }
      ]
    );
  };

  const renderAppointment = ({ item }) => (
    <View style={styles.appointmentCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.customerName}>{item.name}</Text>
        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => handleEditAppointment(item)}
          >
            <Ionicons name="pencil" size={16} color="#5B9CF1" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleDeleteAppointment(item.id)}
          >
            <Ionicons name="trash" size={16} color="#f44336" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Ionicons name="mail" size={16} color="#5B9CF1" />
          <Text style={styles.infoText}>{item.email}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="call" size={16} color="#5B9CF1" />
          <Text style={styles.infoText}>{item.contact_number}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="flower" size={16} color="#5B9CF1" />
          <Text style={styles.infoText}>{item.service}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="time" size={16} color="#5B9CF1" />
          <Text style={styles.infoText}>
            {new Date(item.datetime).toLocaleDateString()} {new Date(item.datetime).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            })}
          </Text>
        </View>
        
        {item.request && (
          <View style={styles.requestContainer}>
            <Text style={styles.requestLabel}>Special Requests:</Text>
            <Text style={styles.requestText}>{item.request}</Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderService = ({ item }) => (
    <View style={styles.serviceCard}>
      <View style={styles.serviceHeader}>
        <Text style={styles.serviceName}>{item.name}</Text>
        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => handleServiceAction('edit', item)}
          >
            <Ionicons name="pencil" size={16} color="#5B9CF1" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleServiceAction('delete', item)}
          >
            <Ionicons name="trash" size={16} color="#f44336" />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.serviceDetails}>{item.duration}min • ${item.price}</Text>
      <Text style={styles.serviceDescription}>{item.description}</Text>
      <View style={styles.serviceStatus}>
        <Text style={[styles.statusBadge, item.active ? styles.activeBadge : styles.inactiveBadge]}>
          {item.active ? 'Active' : 'Inactive'}
        </Text>
      </View>
    </View>
  );

  const renderTodayBooking = ({ item }) => (
    <View style={styles.todayBookingCard}>
      <View style={styles.timeContainer}>
        <Text style={styles.bookingTime}>
          {new Date(item.datetime).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          })}
        </Text>
      </View>
      <View style={styles.bookingInfo}>
        <Text style={styles.bookingName}>{item.name}</Text>
        <Text style={styles.bookingService}>{item.service}</Text>
        <Text style={styles.bookingContact}>{item.email}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9FB9C7" />
        <Text style={styles.loadingText}>Loading appointments...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={getThemeColors()}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.title}>Admin Dashboard</Text>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Ionicons name="log-out" size={24} color="white" />
          </TouchableOpacity>
        </View>
        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.statItem}>
            <Text style={styles.statNumber}>{appointments.length}</Text>
            <Text style={styles.statLabel}>Total Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => setShowTodayModal(true)}
          >
            <Text style={styles.statNumber}>{getTodayBookings().length}</Text>
            <Text style={styles.statLabel}>Today's Bookings</Text>
          </TouchableOpacity>
        </View>
        {upcomingNotification && (
          <View style={styles.notificationBanner}>
            <Ionicons name="alarm" size={16} color="#ff9800" />
            <Text style={styles.notificationText}>
              Upcoming: {upcomingNotification.booking.name} - {upcomingNotification.booking.service} in {upcomingNotification.minutesUntil}min
            </Text>
          </View>
        )}
      </LinearGradient>

      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'appointments' && styles.activeTab]}
          onPress={() => setActiveTab('appointments')}
        >
          <Text style={[styles.tabText, activeTab === 'appointments' && styles.activeTabText]}>Appointments</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'services' && styles.activeTab]}
          onPress={() => setActiveTab('services')}
        >
          <Text style={[styles.tabText, activeTab === 'services' && styles.activeTabText]}>Services</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
          onPress={() => setActiveTab('settings')}
        >
          <Text style={[styles.tabText, activeTab === 'settings' && styles.activeTabText]}>Settings</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'appointments' ? (
        <FlatList
          data={appointments}
          renderItem={renderAppointment}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.appointmentsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={60} color="#cbd5e0" />
              <Text style={styles.emptyText}>No appointments found</Text>
            </View>
          }
        />
      ) : activeTab === 'services' ? (
        <View style={styles.servicesContainer}>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => handleServiceAction('create')}
          >
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.addButtonText}>Add Service</Text>
          </TouchableOpacity>
          <FlatList
            data={services}
            renderItem={renderService}
            keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
            contentContainerStyle={styles.servicesList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      ) : (
        <View style={styles.settingsContainer}>
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={handleSettingsAction}
          >
            <Ionicons name="settings" size={20} color="white" />
            <Text style={styles.settingsButtonText}>Edit App Settings</Text>
          </TouchableOpacity>
          
          <View style={styles.settingsPreview}>
            <Text style={styles.previewTitle}>Current Settings</Text>
            <View style={styles.previewItem}>
              <Text style={styles.previewLabel}>App Name:</Text>
              <Text style={styles.previewValue}>{appSettings.app_name}</Text>
            </View>
            <View style={styles.previewItem}>
              <Text style={styles.previewLabel}>Contact:</Text>
              <Text style={styles.previewValue}>{appSettings.contact_number}</Text>
            </View>
            <View style={styles.previewItem}>
              <Text style={styles.previewLabel}>Email:</Text>
              <Text style={styles.previewValue}>{appSettings.email}</Text>
            </View>
            <View style={styles.previewItem}>
              <Text style={styles.previewLabel}>Logo:</Text>
              <Ionicons name={appSettings.app_logo || 'flower'} size={24} color="#5B9CF1" />
            </View>
          </View>
        </View>
      )}

      {/* Today's Bookings Modal */}
      <Modal visible={showTodayModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Today's Bookings</Text>
            <TouchableOpacity onPress={() => setShowTodayModal(false)}>
              <Ionicons name="close" size={24} color="#4a5568" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={getTodayBookings()}
            renderItem={renderTodayBooking}
            keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
            contentContainerStyle={styles.todayBookingsList}
          />
        </View>
      </Modal>

      {/* Edit Appointment Modal */}
      <Modal visible={showEditModal} animationType="slide" presentationStyle="fullScreen">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Appointment</Text>
            <TouchableOpacity onPress={() => setShowEditModal(false)}>
              <Ionicons name="close" size={24} color="#4a5568" />
            </TouchableOpacity>
          </View>
          {editingAppointment && (
            <ScrollView style={styles.editForm} contentContainerStyle={styles.editFormContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={editingAppointment.name}
                  onChangeText={(text) => setEditingAppointment({...editingAppointment, name: text})}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={editingAppointment.email}
                  onChangeText={(text) => setEditingAppointment({...editingAppointment, email: text})}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mobile Number</Text>
                <TextInput
                  style={styles.input}
                  value={editingAppointment.contact_number}
                  onChangeText={(text) => setEditingAppointment({...editingAppointment, contact_number: text})}
                  keyboardType="phone-pad"
                  maxLength={15}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Services</Text>
                <ScrollView style={styles.serviceSelector} nestedScrollEnabled={true}>
                  {services.map((service) => {
                    const isSelected = editingAppointment.service.includes(service.name);
                    return (
                      <TouchableOpacity
                        key={service.id}
                        style={[styles.serviceOption, isSelected && styles.selectedServiceOption]}
                        onPress={() => {
                          const currentServices = editingAppointment.service.split(', ').filter(s => s.trim());
                          let newServices;
                          if (isSelected) {
                            newServices = currentServices.filter(s => s !== service.name);
                          } else {
                            newServices = [...currentServices, service.name];
                          }
                          setEditingAppointment({...editingAppointment, service: newServices.join(', ')});
                        }}
                      >
                        <View style={[styles.checkbox, isSelected && styles.checkedBox]}>
                          {isSelected && <Ionicons name="checkmark" size={16} color="white" />}
                        </View>
                        <Text style={[styles.serviceOptionText, isSelected && styles.selectedServiceText]}>
                          {service.name} (${service.price})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Appointment Date & Time</Text>
                <View style={styles.dateTimeContainer}>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => {
                      let currentDate = new Date();
                      if (editingAppointment.datetime) {
                        const parsed = new Date(editingAppointment.datetime);
                        if (!isNaN(parsed)) currentDate = parsed;
                      }
                      setSelectedDate(currentDate);
                      setShowDatePicker(true);
                    }}
                  >
                    <View style={styles.dateIconContainer}>
                      <Ionicons name="calendar" size={18} color="#5B9CF1" />
                    </View>
                    <View style={styles.dateTextContainer}>
                      <Text style={styles.dateLabel}>Date</Text>
                      <Text style={styles.dateValue}>
                        {editingAppointment.datetime ? 
                          new Date(editingAppointment.datetime).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          }) : 
                          'Select Date'
                        }
                      </Text>
                    </View>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => {
                      let currentDate = new Date();
                      if (editingAppointment.datetime) {
                        const parsed = new Date(editingAppointment.datetime);
                        if (!isNaN(parsed)) currentDate = parsed;
                      }
                      setSelectedDate(currentDate);
                      setShowTimePicker(true);
                    }}
                  >
                    <View style={styles.timeIconContainer}>
                      <Ionicons name="time" size={18} color="#5B9CF1" />
                    </View>
                    <View style={styles.timeTextContainer}>
                      <Text style={styles.timeLabel}>Time</Text>
                      <Text style={styles.timeValue}>
                        {editingAppointment.datetime ? 
                          new Date(editingAppointment.datetime).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true
                          }) : 
                          'Select Time'
                        }
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
                
                {showDatePicker && (
                  <Modal visible={showDatePicker} transparent={true} animationType="fade">
                    <View style={styles.pickerOverlay}>
                      <View style={styles.pickerContainer}>
                        <View style={styles.pickerHeader}>
                          <Text style={styles.pickerTitle}>Select Date</Text>
                          <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                            <Ionicons name="close" size={24} color="#4a5568" />
                          </TouchableOpacity>
                        </View>
                        <DateTimePicker
                          value={selectedDate}
                          mode="date"
                          display="spinner"
                          onChange={(event, date) => {
                            if (date) {
                              setSelectedDate(date);
                            }
                          }}
                          minimumDate={new Date()}
                          textColor="#1a202c"
                        />
                        <TouchableOpacity 
                          style={styles.pickerDoneButton}
                          onPress={() => {
                            const currentTime = editingAppointment.datetime ? 
                              editingAppointment.datetime.split(' ').slice(1).join(' ') || '9:00 AM' : '9:00 AM';
                            const formattedDate = selectedDate.toISOString().split('T')[0] + ' ' + currentTime;
                            setEditingAppointment({...editingAppointment, datetime: formattedDate});
                            setShowDatePicker(false);
                          }}
                        >
                          <Text style={styles.pickerDoneText}>Done</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Modal>
                )}
                
                {showTimePicker && (
                  <Modal visible={showTimePicker} transparent={true} animationType="fade">
                    <View style={styles.pickerOverlay}>
                      <View style={styles.pickerContainer}>
                        <View style={styles.pickerHeader}>
                          <Text style={styles.pickerTitle}>Select Time</Text>
                          <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                            <Ionicons name="close" size={24} color="#4a5568" />
                          </TouchableOpacity>
                        </View>
                        <DateTimePicker
                          value={selectedDate}
                          mode="time"
                          display="spinner"
                          onChange={(event, time) => {
                            if (time) {
                              setSelectedDate(time);
                            }
                          }}
                          textColor="#1a202c"
                        />
                        <TouchableOpacity 
                          style={styles.pickerDoneButton}
                          onPress={() => {
                            const currentDate = editingAppointment.datetime ? 
                              editingAppointment.datetime.split(' ')[0] : 
                              new Date().toISOString().split('T')[0];
                            const timeString = selectedDate.toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            });
                            const formattedDateTime = currentDate + ' ' + timeString;
                            setEditingAppointment({...editingAppointment, datetime: formattedDateTime});
                            setShowTimePicker(false);
                          }}
                        >
                          <Text style={styles.pickerDoneText}>Done</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Modal>
                )}
              </View>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveAppointment}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* App Settings Modal */}
      <Modal visible={showSettingsModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>App Settings</Text>
            <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
              <Ionicons name="close" size={24} color="#4a5568" />
            </TouchableOpacity>
          </View>
          {editingSettings && (
            <ScrollView style={styles.editForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>App Name</Text>
                <TextInput
                  style={styles.input}
                  value={editingSettings.app_name}
                  onChangeText={(text) => setEditingSettings({...editingSettings, app_name: text})}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>App Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editingSettings.app_desc}
                  onChangeText={(text) => setEditingSettings({...editingSettings, app_desc: text})}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Contact Number</Text>
                <TextInput
                  style={styles.input}
                  value={editingSettings.contact_number}
                  onChangeText={(text) => setEditingSettings({...editingSettings, contact_number: text})}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={editingSettings.email}
                  onChangeText={(text) => setEditingSettings({...editingSettings, email: text})}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Color Theme</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorSelector}>
                  {[
                    { name: 'Blue Ocean', value: '#9FB9C7,#5B9CF1' },
                    { name: 'Purple Dream', value: '#9F7AEA,#667EEA' },
                    { name: 'Green Nature', value: '#68D391,#38B2AC' },
                    { name: 'Pink Sunset', value: '#F687B3,#ED64A6' },
                    { name: 'Orange Fire', value: '#F6AD55,#ED8936' },
                    { name: 'Red Passion', value: '#FC8181,#E53E3E' }
                  ].map(theme => (
                    <TouchableOpacity
                      key={theme.value}
                      style={[
                        styles.colorOption,
                        editingSettings.color_theme === theme.value && styles.selectedColor
                      ]}
                      onPress={() => setEditingSettings({...editingSettings, color_theme: theme.value})}
                    >
                      <LinearGradient
                        colors={theme.value.split(',')}
                        style={styles.colorPreview}
                      />
                      <Text style={styles.colorName}>{theme.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>App Logo</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.logoSelector}>
                  {['flower', 'leaf', 'water', 'flame', 'snow', 'sunny', 'moon', 'heart', 'star', 'diamond', 'rose', 'sparkles'].map(logo => (
                    <TouchableOpacity
                      key={logo}
                      style={[
                        styles.logoOption,
                        editingSettings.app_logo === logo && styles.selectedLogo
                      ]}
                      onPress={() => setEditingSettings({...editingSettings, app_logo: logo})}
                    >
                      <Ionicons name={logo} size={32} color={editingSettings.app_logo === logo ? 'white' : '#5B9CF1'} />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveSettings}>
                <Text style={styles.saveButtonText}>Save Settings</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Service Modal */}
      <Modal visible={showServiceModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{editingService?.id ? 'Edit' : 'Add'} Service</Text>
            <TouchableOpacity onPress={() => setShowServiceModal(false)}>
              <Ionicons name="close" size={24} color="#4a5568" />
            </TouchableOpacity>
          </View>
          {editingService && (
            <ScrollView style={styles.editForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={editingService.name}
                  onChangeText={(text) => setEditingService({...editingService, name: text})}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Duration (minutes)</Text>
                <TextInput
                  style={styles.input}
                  value={editingService.duration?.toString()}
                  onChangeText={(text) => setEditingService({...editingService, duration: parseInt(text) || 0})}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Price</Text>
                <TextInput
                  style={styles.input}
                  value={editingService.price?.toString()}
                  onChangeText={(text) => setEditingService({...editingService, price: parseFloat(text) || 0})}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editingService.description}
                  onChangeText={(text) => setEditingService({...editingService, description: text})}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Benefits</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editingService.benefits || ''}
                  onChangeText={(text) => setEditingService({...editingService, benefits: text})}
                  multiline
                  numberOfLines={3}
                  placeholder="List the benefits of this service..."
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Procedure</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editingService.procedure || ''}
                  onChangeText={(text) => setEditingService({...editingService, procedure: text})}
                  multiline
                  numberOfLines={3}
                  placeholder="Describe the procedure steps..."
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Icon</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconSelector}>
                  {['flower', 'leaf', 'water', 'flame', 'snow', 'sunny', 'moon', 'heart', 'star', 'diamond'].map(icon => (
                    <TouchableOpacity
                      key={icon}
                      style={[styles.iconOption, editingService.icon === icon && styles.selectedIcon]}
                      onPress={() => setEditingService({...editingService, icon})}
                    >
                      <Ionicons name={icon} size={24} color={editingService.icon === icon ? 'white' : '#5B9CF1'} />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.switchGroup}>
                <Text style={styles.inputLabel}>Active</Text>
                <Switch
                  value={editingService.active}
                  onValueChange={(value) => setEditingService({...editingService, active: value})}
                />
              </View>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveService}>
                <Text style={styles.saveButtonText}>{editingService.id ? 'Update' : 'Create'} Service</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#4a5568',
  },
  header: {
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: 'white',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
  },
  logoutButton: {
    padding: 8,
  },
  appointmentsList: {
    padding: 20,
  },
  appointmentCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  customerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
  },
  appointmentDate: {
    fontSize: 14,
    color: '#718096',
    fontWeight: '600',
  },
  cardBody: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#4a5568',
    flex: 1,
  },
  requestContainer: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#f7fafc',
    borderRadius: 8,
  },
  requestLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 4,
  },
  requestText: {
    fontSize: 13,
    color: '#4a5568',
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#718096',
    marginTop: 16,
  },
  notificationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  notificationText: {
    fontSize: 12,
    color: '#ff9800',
    marginLeft: 8,
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 4,
    marginBottom: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#9FB9C7',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#718096',
  },
  activeTabText: {
    color: 'white',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(91, 156, 241, 0.1)',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  servicesContainer: {
    flex: 1,
    padding: 20,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9FB9C7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
  },
  serviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a202c',
  },
  serviceDetails: {
    fontSize: 14,
    color: '#5B9CF1',
    fontWeight: '600',
    marginBottom: 8,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#4a5568',
    marginBottom: 12,
  },
  serviceStatus: {
    alignItems: 'flex-start',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  activeBadge: {
    backgroundColor: '#48bb78',
    color: 'white',
  },
  inactiveBadge: {
    backgroundColor: '#cbd5e0',
    color: '#4a5568',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a202c',
  },
  todayBookingCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  timeContainer: {
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingTime: {
    fontSize: 16,
    fontWeight: '700',
    color: '#5B9CF1',
  },
  bookingInfo: {
    flex: 1,
  },
  bookingName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 4,
  },
  bookingService: {
    fontSize: 14,
    color: '#5B9CF1',
    marginBottom: 4,
  },
  bookingContact: {
    fontSize: 12,
    color: '#718096',
  },
  editForm: {
    flex: 1,
    padding: 20,
  },
  editFormContent: {
    paddingBottom: 100,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: '#9FB9C7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  settingsContainer: {
    flex: 1,
    padding: 20,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9FB9C7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  settingsButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
  },
  settingsPreview: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 16,
  },
  previewItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4a5568',
  },
  previewValue: {
    fontSize: 14,
    color: '#2d3748',
    flex: 1,
    textAlign: 'right',
    marginLeft: 12,
  },
  colorSelector: {
    marginTop: 8,
  },
  colorOption: {
    alignItems: 'center',
    marginRight: 16,
    padding: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#5B9CF1',
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
  },
  colorName: {
    fontSize: 12,
    color: '#4a5568',
    textAlign: 'center',
  },
  logoSelector: {
    marginTop: 8,
  },
  logoOption: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(91, 156, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedLogo: {
    backgroundColor: '#5B9CF1',
    borderColor: '#5B9CF1',
  },
  serviceSelector: {
    maxHeight: 150,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    paddingVertical: 8,
  },
  serviceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectedServiceOption: {
    backgroundColor: 'rgba(91, 156, 241, 0.1)',
    borderColor: '#5B9CF1',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#cbd5e0',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedBox: {
    backgroundColor: '#5B9CF1',
    borderColor: '#5B9CF1',
  },
  serviceOptionText: {
    fontSize: 14,
    color: '#4a5568',
    flex: 1,
  },
  selectedServiceText: {
    color: '#5B9CF1',
    fontWeight: '600',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateIconContainer: {
    marginRight: 12,
  },
  timeIconContainer: {
    marginRight: 12,
  },
  dateTextContainer: {
    flex: 1,
  },
  timeTextContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
    marginBottom: 2,
  },
  timeLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 14,
    color: '#2d3748',
    fontWeight: '600',
  },
  timeValue: {
    fontSize: 14,
    color: '#2d3748',
    fontWeight: '600',
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    margin: 20,
    minWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a202c',
  },
  pickerDoneButton: {
    backgroundColor: '#5B9CF1',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  pickerDoneText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  iconSelector: {
    marginTop: 8,
  },
  iconOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(91, 156, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedIcon: {
    backgroundColor: '#5B9CF1',
    borderColor: '#5B9CF1',
  },
});