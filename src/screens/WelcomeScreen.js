import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ApiService from '../services/ApiService';

const { width, height } = Dimensions.get('window');

const serviceImages = {
  'image1.png': require('../../assets/images/image1.png'),
  'image2.png': require('../../assets/images/image2.png'),
  'image3.png': require('../../assets/images/image3.png'),
  'image4.png': require('../../assets/images/image4.png'),
  'image5.png': require('../../assets/images/image5.png'),
  'image6.png': require('../../assets/images/image6.png'),
  'image7.png': require('../../assets/images/image7.png'),
  'image8.png': require('../../assets/images/image8.png'),
  'image9.png': require('../../assets/images/image9.png'),
  'image10.png': require('../../assets/images/image10.png'),
  'image11.png': require('../../assets/images/image11.png'),
};

export default function WelcomeScreen({ navigation }) {
  const [appSettings, setAppSettings] = useState({
    app_name: 'Serenity Spa',
    app_desc: 'Premium wellness treatments to rejuvenate your body, mind, and spirit.',
    color_theme: '#9FB9C7,#5B9CF1',
    app_logo: 'flower'
  });
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    loadAppSettings();
    startAnimations();
  }, []);

  const loadAppSettings = async () => {
    try {
      const data = await ApiService.getAppSettings();
      setAppSettings(data);
    } catch (error) {
      console.log('Using default settings');
    }
  };

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getThemeColors = () => {
    return appSettings.color_theme ? appSettings.color_theme.split(',') : ['#9FB9C7', '#5B9CF1'];
  };

  const handleGetStarted = () => {
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={[...getThemeColors(), '#667eea']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Floating Elements */}
        <View style={styles.floatingElements}>
          <Animated.View style={[styles.floatingCircle1, { opacity: fadeAnim }]} />
          <Animated.View style={[styles.floatingCircle2, { opacity: fadeAnim }]} />
          <Animated.View style={[styles.floatingCircle3, { opacity: fadeAnim }]} />
        </View>

        <ScrollView 
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <Animated.View 
            style={[
              styles.headerSection,
              {
                opacity: fadeAnim,
                transform: [
                  { translateY: slideAnim },
                  { scale: scaleAnim }
                ]
              }
            ]}
          >
            <View style={styles.logoContainer}>
              <View style={styles.logoBackground}>
                <Ionicons name={appSettings.app_logo || 'flower'} size={40} color="white" />
              </View>
            </View>
            
            <Text style={styles.welcomeText}>Welcome to</Text>
            <Text style={styles.appName}>{appSettings.app_name}</Text>
            <Text style={styles.tagline}>{appSettings.app_desc}</Text>
          </Animated.View>

          {/* Services Preview */}
          <Animated.View 
            style={[styles.servicesSection, { opacity: fadeAnim }]}
          >
            <Text style={styles.sectionTitle}>Our Premium Services</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.servicesScroll}
              contentContainerStyle={styles.servicesContent}
            >
              {Object.entries(serviceImages).map(([key, image], index) => (
                <Animated.View 
                  key={key}
                  style={[
                    styles.serviceCard,
                    {
                      opacity: fadeAnim,
                      transform: [{ scale: scaleAnim }]
                    }
                  ]}
                >
                  <Image source={image} style={styles.serviceImage} />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.serviceOverlay}
                  >
                    <Text style={styles.serviceTitle}>Service {index + 1}</Text>
                  </LinearGradient>
                </Animated.View>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Features Section */}
          <Animated.View 
            style={[styles.featuresSection, { opacity: fadeAnim }]}
          >
            <View style={styles.featureRow}>
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="star" size={24} color={getThemeColors()[1]} />
                </View>
                <Text style={styles.featureText}>Premium Quality</Text>
              </View>
              
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="people" size={24} color={getThemeColors()[1]} />
                </View>
                <Text style={styles.featureText}>Expert Therapists</Text>
              </View>
            </View>
            
            <View style={styles.featureRow}>
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="leaf" size={24} color={getThemeColors()[1]} />
                </View>
                <Text style={styles.featureText}>Natural Products</Text>
              </View>
              
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="shield-checkmark" size={24} color={getThemeColors()[1]} />
                </View>
                <Text style={styles.featureText}>Safe & Clean</Text>
              </View>
            </View>
          </Animated.View>

          {/* CTA Section */}
          <Animated.View 
            style={[
              styles.ctaSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <TouchableOpacity
              style={styles.getStartedButton}
              onPress={handleGetStarted}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>Get Started</Text>
                <Ionicons name="arrow-forward" size={20} color="white" />
              </LinearGradient>
            </TouchableOpacity>
            
            <Text style={styles.skipText}>
              Swipe up to explore our services
            </Text>
          </Animated.View>
        </ScrollView>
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
    top: height * 0.1,
    right: width * 0.1,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  floatingCircle2: {
    position: 'absolute',
    top: height * 0.3,
    left: width * 0.05,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  floatingCircle3: {
    position: 'absolute',
    bottom: height * 0.2,
    right: width * 0.2,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: height * 0.1,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginBottom: 40,
  },
  logoContainer: {
    marginBottom: 30,
  },
  logoBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  welcomeText: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '400',
    marginBottom: 8,
    letterSpacing: 1,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  servicesSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 30,
  },
  servicesScroll: {
    paddingLeft: 30,
  },
  servicesContent: {
    paddingRight: 30,
  },
  serviceCard: {
    width: 160,
    height: 120,
    borderRadius: 16,
    marginRight: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  serviceImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  serviceOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
    padding: 12,
  },
  serviceTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  featuresSection: {
    paddingHorizontal: 30,
    marginBottom: 50,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  featureItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 8,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  ctaSection: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  getStartedButton: {
    width: width * 0.7,
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 10,
    letterSpacing: 0.5,
  },
  skipText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '500',
  },
});