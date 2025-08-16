import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Video } from 'expo-av';
import ApiService from '../services/ApiService';


const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [appSettings, setAppSettings] = useState({
    app_name: 'Serenity Spa',
    app_desc: 'Premium wellness treatments to rejuvenate your body, mind, and spirit.',
    contact_number: '(555) 123-SERENE',
    email: 'info@serenityspa.com',
    color_theme: '#9FB9C7,#5B9CF1',
    app_logo: 'flower'
  });

  useEffect(() => {
    loadAppSettings();
  }, []);

  const loadAppSettings = async () => {
    try {
      const data = await ApiService.getAppSettings();
      setAppSettings(data);
    } catch (error) {
      console.log('Using default app settings');
    }
  };

  // Reload settings when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAppSettings();
    });
    return unsubscribe;
  }, [navigation]);

  const getThemeColors = () => {
    return appSettings.color_theme ? appSettings.color_theme.split(',') : ['#9FB9C7', '#5B9CF1'];
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={getThemeColors()}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <Ionicons name={appSettings.app_logo || 'flower'} size={50} color="white" />
          </View>
          <Text style={styles.title}>{appSettings.app_name}</Text>
          <Text style={styles.subtitle}>{appSettings.app_desc}</Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.videoSection}>
          <Video
            source={require('../../assets/spa-video.mp4')}
            style={styles.promoVideo}
            shouldPlay
            isLooping
            isMuted
            resizeMode="cover"
          />
        </View>
        <TouchableOpacity
          style={styles.mainBookButton}
          onPress={() => navigation.navigate('Services')}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={getThemeColors()}
            style={styles.mainButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="calendar" size={28} color="white" />
            <Text style={styles.mainButtonText}>Book Now</Text>
            <Ionicons name="arrow-forward" size={24} color="white" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.infoSection}>
          <Text style={styles.welcomeText}>Welcome to {appSettings.app_name}</Text>
          <Text style={styles.descriptionText}>
            {appSettings.app_desc}
          </Text>
        </View>

        <View style={styles.contactSection}>
          <View style={styles.contactCard}>
            <Ionicons name="call" size={24} color="#5B9CF1" />
            <View>
              <Text style={styles.contactLabel}>Call Us</Text>
              <Text style={styles.contactValue}>{appSettings.contact_number}</Text>
            </View>
          </View>
          <View style={styles.contactCard}>
            <Ionicons name="time" size={24} color="#5B9CF1" />
            <View>
              <Text style={styles.contactLabel}>Hours</Text>
              <Text style={styles.contactValue}>8:00 AM - 10:00 PM</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => navigation.navigate('AdminLogin')}
          activeOpacity={0.8}
        >
          <Ionicons name="shield-checkmark" size={20} color={getThemeColors()[0]} />
          <Text style={[styles.adminButtonText, { color: getThemeColors()[0] }]}>Admin Access</Text>
        </TouchableOpacity>

        <View style={styles.featuresGrid}>
          <View style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Ionicons name="star" size={28} color="white" />
            </View>
            <Text style={styles.featureTitle}>Premium Services</Text>
            <Text style={styles.featureDesc}>Professional treatments</Text>
          </View>
          
          <View style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Ionicons name="people" size={28} color="white" />
            </View>
            <Text style={styles.featureTitle}>Expert Therapists</Text>
            <Text style={styles.featureDesc}>Certified professionals</Text>
          </View>
          
          <View style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Ionicons name="leaf" size={28} color="white" />
            </View>
            <Text style={styles.featureTitle}>Natural Products</Text>
            <Text style={styles.featureDesc}>Organic & eco-friendly</Text>
          </View>
          
          <View style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Ionicons name="shield-checkmark" size={28} color="white" />
            </View>
            <Text style={styles.featureTitle}>Safe & Clean</Text>
            <Text style={styles.featureDesc}>Sanitized environment</Text>
          </View>
        </View>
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
    height: height * 0.35,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: -30,
  },
  videoSection: {
    marginBottom: 25,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  promoVideo: {
    width: '100%',
    height: 200,
  },
  mainBookButton: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  mainButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 24,
    minHeight: 60,
  },
  mainButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  infoSection: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 20,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: 10,
    textAlign: 'center',
  },
  descriptionText: {
    fontSize: 15,
    color: '#4a5568',
    lineHeight: 22,
    textAlign: 'center',
  },
  contactSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  contactCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contactLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
    marginLeft: 12,
  },
  contactValue: {
    fontSize: 12,
    color: '#2d3748',
    fontWeight: '700',
    marginLeft: 12,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: (width - 50) / 2,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#5B9CF1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2d3748',
    marginBottom: 4,
    textAlign: 'center',
  },
  featureDesc: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 16,
  },
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  adminButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9FB9C7',
    marginLeft: 8,
  },

});