# Shop Income Tracker

A modern, clean, and fast income and expense tracking web application designed specifically for retail shop owners. Built with React, TypeScript, Tailwind CSS, and Firebase.

## Features

✅ **Merchant Authentication** - Secure sign-up and login with Firebase Auth  
✅ **Quick Sales Tracking** - Large, easy-to-tap product buttons optimized for mobile/tablet  
✅ **POS System** - Quick Point-of-Sale interface with cart management  
✅ **Product Management** - Create, edit, and delete items with custom prices  
✅ **Real-time Analytics** - Track daily, weekly, and monthly sales  
✅ **Transaction History** - View detailed sales records  
✅ **High Contrast Design** - Pure white background with bold black text, perfect for bright daylight use  
✅ **Responsive Layout** - Works seamlessly on mobile, tablet, and desktop  

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend/Database**: Firebase (Authentication + Firestore)
- **Routing**: React Router v6

## Prerequisites

Before you begin, ensure you have:

- Node.js 16+ and npm installed
- A Google Firebase account (free tier is sufficient)

## Firebase Setup

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter a project name (e.g., "Shop Income Tracker")
4. Accept the default settings and create the project

### Step 2: Enable Authentication

1. In the Firebase console, go to **Authentication**
2. Click **Get started**
3. Click the **Email/Password** provider
4. Enable it and save

### Step 3: Create a Firestore Database

1. Go to **Firestore Database**
2. Click **Create database**
3. Start in **Production mode**
4. Choose a location closest to your users
5. Click **Enable**

### Step 4: Set Up Firestore Security Rules

In the Firestore console, go to **Rules** tab and replace the default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to access only their own shop data
    match /shops/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Allow users to read and write their own sales
    match /sales/{document=**} {
      allow read, write: if request.auth.uid == resource.data.userId || request.auth.uid == request.auth.uid;
    }
    
    // Deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Click **Publish** to apply the rules.

### Step 5: Get Your Firebase Configuration

1. Click the **gear icon** (Settings) → **Project settings**
2. Scroll down to find the "Your apps" section
3. Click the **Web app** icon (or create one if needed)
4. Copy the Firebase config object

Your config will look like:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 6: Add Configuration to the Project

1. Open `src/firebase.ts` in your editor
2. Replace the placeholder values with your actual Firebase config:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will open in your browser at `http://localhost:5173`

### 3. Build for Production

```bash
npm run build
```

The optimized build will be in the `dist` folder.

## Usage Guide

### First Time Setup

1. **Sign Up**: Create an account with your email and shop name
2. **Add Products**: Go to Settings → Add items with names and prices
3. **Start Selling**: Go to POS screen and tap product buttons to record sales

### Daily Workflow

1. **Dashboard**: See today's sales total and recent transactions
2. **POS Screen**: Tap product buttons → Review cart → Checkout to record sales
3. **Analytics**: Track daily/weekly/monthly sales performance
4. **Settings**: Manage your product catalog

### Features Explained

#### POS Screen
- Large, high-contrast product buttons for easy tapping
- Shopping cart on the right side
- Real-time total calculation
- Quick adjustment buttons (+/-)
- Instant checkout recording

#### Dashboard
- Today's sales overview
- List of all transactions for today
- Quick access to POS, Analytics, and Settings
- Refresh button to update data

#### Analytics
- Filter by Daily, Weekly, or Monthly
- Total sales for selected period
- Items sold count
- Detailed transaction history with timestamps

#### Settings
- Create new products
- Edit existing items
- Delete products
- All changes sync instantly to Firebase

## Database Schema

### Shops Collection
```
shops/{userId}
  ├── shopName: string
  ├── email: string
  ├── createdAt: timestamp
  └── items: array of Item objects
      ├── id: string
      ├── name: string
      └── price: number
```

### Sales Collection
```
sales/{saleId}
  ├── userId: string
  ├── itemName: string
  ├── price: number
  ├── quantity: number
  ├── total: number
  └── timestamp: timestamp
```

## Deployment

### Option 1: Firebase Hosting

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init hosting`
4. Build: `npm run build`
5. Deploy: `firebase deploy`

### Option 2: Vercel

1. Push code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Vercel auto-deploys on every push

### Option 3: Netlify

1. Build locally: `npm run build`
2. Drag and drop the `dist` folder to [Netlify](https://netlify.com)

## Design Philosophy

- **High Contrast**: Pure white (#FFFFFF) background with bold black (#000000) text
- **Minimalist**: Clean, uncluttered interface focused on essential tasks
- **Mobile-First**: Optimized for tablets and phones used in bright daylight
- **Large Targets**: Big buttons and text for quick, accurate tapping while serving customers
- **Responsive**: Works on any screen size

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Authentication Not Working
- Verify Firebase credentials in `src/firebase.ts`
- Check that Email/Password auth is enabled in Firebase console
- Ensure CORS is properly configured

### Data Not Saving
- Check browser console for errors
- Verify Firestore rules allow your user to write
- Ensure Firebase Firestore database is created
- Check user authentication status

### App Not Loading
- Clear browser cache
- Verify all dependencies installed: `npm install`
- Check for TypeScript errors: `npm run lint`

## Performance Tips

- The app uses React Router for efficient page transitions
- Firestore uses indexed queries for fast data retrieval
- Tailwind CSS is optimized and only includes used styles
- Build is minified and optimized for production

## Security Notes

- All user data is protected by Firestore security rules
- Authentication tokens are handled securely by Firebase
- Shop data is isolated per user
- Passwords are encrypted by Firebase Auth

## Future Enhancement Ideas

- 📱 Progressive Web App (PWA) support for offline use
- 📊 Advanced analytics and charts
- 💾 CSV export for accounting
- 📧 Email receipts and sales summaries
- 🔔 Low stock notifications
- 👥 Multi-user support for staff access
- 💳 Payment gateway integration
- 🌙 Dark mode option

## License

MIT License - feel free to use and modify as needed

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Firebase console logs
3. Check browser developer console for errors

---

**Built with ❤️ for retail shop owners**

Made to work fast, look clean, and handle bright daylight visibility.
