import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppSettings } from '../context/AppSettingsContext';
import ApiService from '../services/ApiService';

export default function ServiceSelectionScreen({ navigation }) {
  const { getThemeColors } = useAppSettings();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedServices, setSelectedServices] = useState([]);
  const [expandedItems, setExpandedItems] = useState({});

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const servicesData = await ApiService.getSpaServices();
      const activeServices = servicesData.filter(service => service.active);
      setServices(activeServices);
    } catch (error) {
      Alert.alert('Error', 'Failed to load services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleServiceSelect = (service) => {
    const isSelected = selectedServices.find(s => s.id === service.id);
    if (isSelected) {
      setSelectedServices(selectedServices.filter(s => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const toggleExpanded = (serviceId) => {
    setExpandedItems(prev => ({
      ...prev,
      [serviceId]: !prev[serviceId]
    }));
  };

  const handleContinue = () => {
    if (selectedServices.length === 0) {
      Alert.alert('Please Select', 'Please select at least one service to continue.');
      return;
    }
    navigation.navigate('Booking', { selectedServices });
  };

  const renderServiceCard = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.serviceCard,
        selectedServices.find(s => s.id === item.id) && styles.selectedCard
      ]}
      onPress={() => handleServiceSelect(item)}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={selectedServices.find(s => s.id === item.id) ? getThemeColors() : ['white', 'white']}
        style={styles.cardGradient}
      >
        <View style={styles.cardHeader}>
          <View style={[
            styles.iconContainer,
            selectedServices.find(s => s.id === item.id) && styles.selectedIcon
          ]}>
            <Ionicons 
              name={item.icon || 'flower'} 
              size={28} 
              color={selectedServices.find(s => s.id === item.id) ? 'white' : '#5B9CF1'} 
            />
          </View>
          <View style={[
            styles.priceTag,
            selectedServices.find(s => s.id === item.id) && styles.selectedPriceTag
          ]}>
            <Text style={[
              styles.price,
              selectedServices.find(s => s.id === item.id) && styles.selectedPrice
            ]}>${item.price}</Text>
          </View>
        </View>
        
        <Text style={[
          styles.serviceName,
          selectedServices.find(s => s.id === item.id) && styles.selectedServiceName
        ]}>{item.name}</Text>
        
        <Text style={[
          styles.serviceDescription,
          selectedServices.find(s => s.id === item.id) && styles.selectedDescription
        ]} numberOfLines={expandedItems[item.id] ? undefined : 2}>{item.description}</Text>
        
        <View style={styles.benefitsContainer}>
          <Text style={[
            styles.benefitsTitle,
            selectedServices.find(s => s.id === item.id) && styles.selectedBenefitsTitle
          ]}>Benefits:</Text>
          <Text style={[
            styles.benefitsText,
            selectedServices.find(s => s.id === item.id) && styles.selectedBenefitsText
          ]} numberOfLines={expandedItems[item.id] ? undefined : 2}>{item.benefits || 'Relaxation and wellness benefits'}</Text>
        </View>
        
        <View style={styles.procedureContainer}>
          <Text style={[
            styles.procedureTitle,
            selectedServices.find(s => s.id === item.id) && styles.selectedProcedureTitle
          ]}>Procedure:</Text>
          <Text style={[
            styles.procedureText,
            selectedServices.find(s => s.id === item.id) && styles.selectedProcedureText
          ]} numberOfLines={expandedItems[item.id] ? undefined : 2}>{item.procedure || 'Professional spa treatment procedure'}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.readMoreButton}
          onPress={() => toggleExpanded(item.id)}
        >
          <Text style={[
            styles.readMoreText,
            selectedServices.find(s => s.id === item.id) && styles.selectedReadMoreText
          ]}>
            {expandedItems[item.id] ? 'Read Less' : 'Read More'}
          </Text>
        </TouchableOpacity>
        
        <View style={styles.serviceFooter}>
          <View style={styles.durationBadge}>
            <Ionicons 
              name="time" 
              size={16} 
              color={selectedServices.find(s => s.id === item.id) ? 'white' : '#718096'} 
            />
            <Text style={[
              styles.durationText,
              selectedServices.find(s => s.id === item.id) && styles.selectedDurationText
            ]}>{item.duration} min</Text>
          </View>
          
          {selectedServices.find(s => s.id === item.id) && (
            <View style={styles.selectedBadge}>
              <Ionicons name="checkmark-circle" size={24} color="white" />
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9FB9C7" />
        <Text style={styles.loadingText}>Loading services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[...getThemeColors(), '#667eea']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.floatingElements}>
          <View style={styles.floatingCircle1} />
          <View style={styles.floatingCircle2} />
        </View>
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Choose Your Service</Text>
          <Text style={styles.headerSubtitle}>Select from our premium wellness treatments</Text>
        </View>

        <FlatList
          data={services}
          renderItem={renderServiceCard}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.servicesList}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.continueButton, selectedServices.length === 0 && styles.disabledButton]}
            onPress={handleContinue}
            disabled={selectedServices.length === 0}
          >
            <LinearGradient
              colors={selectedServices.length > 0 ? ['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)'] : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
              style={styles.buttonGradient}
            >
              <Text style={[styles.buttonText, selectedServices.length === 0 && styles.disabledButtonText]}>
                Continue to Booking ({selectedServices.length})
              </Text>
              <Ionicons 
                name="arrow-forward" 
                size={20} 
                color={selectedServices.length > 0 ? 'white' : 'rgba(255,255,255,0.5)'} 
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
  },
  floatingElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingCircle1: {
    position: 'absolute',
    top: '10%',
    right: '5%',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  floatingCircle2: {
    position: 'absolute',
    bottom: '15%',
    left: '8%',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: 'white',
  },
  header: {
    padding: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 22,
  },
  servicesList: {
    padding: 20,
    paddingTop: 10,
  },
  serviceCard: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  selectedCard: {
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  cardGradient: {
    padding: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(91, 156, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  priceTag: {
    backgroundColor: '#5B9CF1',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selectedPriceTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  price: {
    color: 'white',
    fontWeight: '700',
    fontSize: 18,
  },
  selectedPrice: {
    color: 'white',
  },
  serviceName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2d3748',
    marginBottom: 10,
  },
  selectedServiceName: {
    color: 'white',
  },
  serviceDescription: {
    fontSize: 16,
    color: '#4a5568',
    lineHeight: 24,
    marginBottom: 16,
  },
  selectedDescription: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  benefitsContainer: {
    marginBottom: 12,
  },
  benefitsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 4,
  },
  selectedBenefitsTitle: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  benefitsText: {
    fontSize: 14,
    color: '#4a5568',
    lineHeight: 20,
  },
  selectedBenefitsText: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  procedureContainer: {
    marginBottom: 12,
  },
  procedureTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 4,
  },
  selectedProcedureTitle: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  procedureText: {
    fontSize: 14,
    color: '#4a5568',
    lineHeight: 20,
  },
  selectedProcedureText: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  readMoreButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5B9CF1',
  },
  selectedReadMoreText: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(113, 128, 150, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  durationText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#718096',
  },
  selectedDurationText: {
    color: 'white',
  },
  selectedBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    padding: 4,
  },
  footer: {
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  continueButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 12,
    letterSpacing: 0.5,
  },
  disabledButtonText: {
    color: 'rgba(255,255,255,0.5)',
  },
});