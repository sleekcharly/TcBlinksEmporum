/**
 * Firebase Admin configuration and setup.
 * This file initializes the Firebase Admin SDK, which provides elevated privileges
 * for server-side operations such as managing user authentication and bypassing
 * standard Firestore security rules.
 */
import { initFirestore } from '@auth/firebase-adapter';
import admin from 'firebase-admin';

// Define the global Firebase Admin app instance
let app;

// Check if the app is already initialized to prevent re-initialization errors during hot-reloading in Next.js
if (!admin.apps.length) {
  app = admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY,
    }),
  });
}

/**
 * Admin Firestore Instance.
 * This instance is used to interact with Firestore with zero restrictions,
 * completely bypassing security rules. It uses the Firebase Adapter initializer.
 */
const adminDb = initFirestore({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY,
  }),
});

/**
 * Admin Authentication Instance.
 * Used for administrative tasks such as creating custom authentication tokens for clients
 * or managing users securely from the server.
 */
const adminAuth = admin.auth(app);

export { adminDb, adminAuth };
