/**
 * Firebase Client SDK configuration and setup.
 * This file initializes Firebase for use in the browser/client side.
 */
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';

// Load Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

/**
 * Initialize Firebase App.
 * We first check if the app is already initialized (e.g., during Next.js Hot Module Replacement)
 * to avoid throwing errors for duplicate initialization.
 */
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Initialize individual Firebase services using the initialized app instance
const auth = getAuth(app); // Client-side authentication service
const db = getFirestore(app); // Client-side Firestore database
const functions = getFunctions(app); // Client-side callable Cloud Functions
const storage = getStorage(app); // Client-side storage service

export { db, auth, functions, storage };
