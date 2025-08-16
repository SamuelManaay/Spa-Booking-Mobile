# Quick Setup Guide

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API Endpoints
Edit `src/constants/Config.js` and replace the placeholder URL:
```javascript
export const API_BASE_URL = 'https://YOUR_NETLIFY_SITE.netlify.app/.netlify/functions';
```

### 3. Start Development Server
```bash
npm start
```

### 4. Test on Your Device
- Install **Expo Go** app on your phone
- Scan the QR code that appears in your terminal/browser
- The app should load on your device!

## 📱 What's New

### ✅ Converted from Web to Mobile
- **Home Screen** - Welcome page with spa branding
- **Service Selection** - Browse and select spa services
- **Booking Form** - Enter details and select date/time
- **Confirmation** - View booking confirmation

### 🎨 Mobile-Optimized Features
- Touch-friendly interface
- Native navigation
- Responsive design
- Loading states
- Error handling

### 🔧 Technical Improvements
- Modular code structure
- Reusable components
- Centralized styling
- API service layer

## 🛠️ File Organization

```
✅ ORGANIZED STRUCTURE:
├── src/                    # All source code
│   ├── screens/           # App screens
│   ├── components/        # Reusable components
│   ├── services/          # API integration
│   ├── constants/         # Colors, config
│   └── utils/             # Helper functions
├── assets/                # Images and icons
├── functions/             # Backend (Netlify functions)
└── old-web-files/         # Original web files (reference)

❌ CLEANED UP:
- Removed duplicate files
- Organized web files into reference folder
- Created proper React Native structure
```

## 🔗 Backend Integration

Your existing Netlify functions are preserved and integrated:
- `getSpaServices` - Loads available services
- `create` - Creates new appointments
- Database connection maintained

## 📋 Next Steps

1. **Test the app** on your device
2. **Update API URL** in Config.js
3. **Customize colors** in Colors.js if needed
4. **Deploy** when ready using Expo build

## 🆘 Need Help?

- Check the main README.md for detailed documentation
- Ensure your Netlify functions are deployed and accessible
- Make sure your device and computer are on the same network for Expo Go

## 🎉 You're Ready!

Your spa booking app is now converted to React Native with proper file organization. The messy structure has been cleaned up and everything is mobile-optimized!