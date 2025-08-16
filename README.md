# Serenity Spa Mobile App

A React Native mobile application for booking spa appointments, built with Expo Go.

## Features

- 🌸 Beautiful spa-themed UI design
- 📱 Native mobile experience with React Native
- 🗓️ Service selection and appointment booking
- 💆‍♀️ Integration with existing Netlify backend functions
- ✨ Smooth navigation and user experience

## Project Structure

```
spa-mobile/
├── src/
│   ├── components/          # Reusable UI components
│   ├── screens/            # App screens
│   │   ├── HomeScreen.js
│   │   ├── ServiceSelectionScreen.js
│   │   ├── BookingScreen.js
│   │   └── ConfirmationScreen.js
│   ├── services/           # API services
│   │   └── ApiService.js
│   ├── constants/          # App constants
│   │   ├── Colors.js
│   │   └── Config.js
│   └── utils/              # Utility functions
├── assets/                 # Images and icons
├── functions/              # Netlify serverless functions (backend)
├── routes/                 # Backend routes
├── old-web-files/          # Original web files (for reference)
├── App.js                  # Main app component
├── package.json
└── app.json               # Expo configuration
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI: `npm install -g @expo/cli`
- Expo Go app on your mobile device

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Update API configuration:**
   - Open `src/constants/Config.js`
   - Replace `your-netlify-site.netlify.app` with your actual Netlify site URL

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on your device:**
   - Scan the QR code with Expo Go app (Android) or Camera app (iOS)
   - Or press 'a' for Android emulator, 'i' for iOS simulator

### Backend Setup

The app uses the existing Netlify functions for the backend. Make sure your Netlify functions are deployed and accessible:

- `/.netlify/functions/getSpaServices` - Get available spa services
- `/.netlify/functions/create` - Create new appointment

### Environment Variables

Create a `.env` file in the root directory if you need to configure environment-specific settings:

```
EXPO_PUBLIC_API_BASE_URL=https://your-netlify-site.netlify.app/.netlify/functions
```

## Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser (for testing)

## Key Features Converted from Web

### ✅ Completed Conversions

1. **Service Selection** - Converted from web cards to mobile-friendly list
2. **Booking Form** - Native mobile form inputs with validation
3. **Date/Time Selection** - Touch-friendly date and time pickers
4. **Appointment Confirmation** - Mobile-optimized confirmation screen
5. **API Integration** - Connected to existing Netlify functions

### 🎨 Design Improvements

- **Mobile-First Design** - Optimized for touch interactions
- **Native Navigation** - React Navigation for smooth transitions
- **Consistent Theming** - Centralized color scheme and styling
- **Responsive Layout** - Adapts to different screen sizes

### 🔧 Technical Improvements

- **Modular Architecture** - Organized code structure
- **Reusable Components** - Consistent UI elements
- **Error Handling** - Proper error states and user feedback
- **Loading States** - Visual feedback during API calls

## Customization

### Colors and Theming

Edit `src/constants/Colors.js` to customize the app's color scheme:

```javascript
export const Colors = {
  primary: '#9FB9C7',    // Main brand color
  secondary: '#C8F2F8',  // Secondary brand color
  accent: '#5B9CF1',     // Accent color
  // ... other colors
};
```

### API Endpoints

Update `src/constants/Config.js` to point to your backend:

```javascript
export const API_BASE_URL = 'https://your-domain.netlify.app/.netlify/functions';
```

## Deployment

### Building for Production

1. **Build the app:**
   ```bash
   expo build:android  # For Android
   expo build:ios      # For iOS
   ```

2. **Submit to app stores:**
   ```bash
   expo submit:android  # Google Play Store
   expo submit:ios      # Apple App Store
   ```

## Troubleshooting

### Common Issues

1. **Metro bundler issues:**
   ```bash
   npx expo start --clear
   ```

2. **Dependencies issues:**
   ```bash
   rm -rf node_modules
   npm install
   ```

3. **Expo Go connection issues:**
   - Make sure your device and computer are on the same network
   - Try restarting the Expo development server

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on both iOS and Android
5. Submit a pull request

## License

This project is licensed under the MIT License.