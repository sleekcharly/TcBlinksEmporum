/**
 * Core Authentication Configuration (NextAuth.js)
 * 
 * Defines the primary behavior for NextAuth, linking the database adapter,
 * managing session strategies, integrating Edge-compatible providers, 
 * and controlling JWT/Session lifecycle callbacks.
 */

import NextAuth from 'next-auth';
import { adminAuth, adminDb } from './lib/firebase-admin';
import { FirestoreAdapter } from '@auth/firebase-adapter';

import { collection, doc, updateDoc } from 'firebase/firestore';
import { getUserByIdRef } from './data/User';

import { UserRole } from './lib';
import { db } from './lib/firebase';

import authConfig from './auth.config';

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  events: {
    /**
     * Fired when an OAuth account (Google, Facebook, etc.) is successfully linked to a user.
     * This event automatically marks their email as verified, assigns the default USER role,
     * and flags the account as an OAuth sign-up.
     */
    async linkAccount({ user }) {
      // update user document
      const usersCollection = collection(db, 'users');
      const userRef = doc(usersCollection, user.id);

      await updateDoc(userRef, {
        emailVerified: new Date(),
        role: 'USER',
        isOAuth: true,
      });
    },
  },
  callbacks: {
    /**
     * Fired during the sign-in process. 
     * This acts as an interception point where you can optionally block users 
     * from logging in based on certain rules (e.g., forcing email verification).
     */
    async signIn({ user, account }) {
      // Allow OAuth without email verification
      if (account?.provider !== 'credentials') {
        return true;
      }

      return true;
    },

    /**
     * Fired whenever a session is checked (e.g., using `useSession()` built-in hook or `auth()`).
     * This maps properties stored securely within the JWT token directly 
     * into the client-accessible Session object.
     */
    // @ts-ignore
    async session({ token, session }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;

        // Generate a custom Firebase token using the Admin SDK. 
        // This is crucial for synchronizing NextAuth with the Firebase Client SDK on the frontend.
        const firebaseToken = await adminAuth.createCustomToken(token.sub);
        session.firebaseToken = firebaseToken;
      }

      if (token.role && session.user) {
        session.user.role = token.role as UserRole;
      }

      if (session.user) {
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.isOAuth = token.isOAuth as boolean;
      }

      return session;
    },

    /**
     * Fired whenever a JSON Web Token is created (on sign in) or updated.
     * We query the database to retrieve the absolute latest user data and 
     * inject it into the JWT. This guarantees the token isn't holding stale data.
     */
    async jwt({ token }) {
      if (!token.sub) return token;

      // Query database for up-to-date user info using the Admin SDK
      const userQuerySnapshot = await getUserByIdRef(token.sub);

      if (!userQuerySnapshot.exists) return token;

      const existingUser = userQuerySnapshot.data();

      if (!existingUser) return token;

      token.isOAuth = existingUser.isOAuth;
      token.name = existingUser.name;
      token.email = existingUser.email;
      token.role = existingUser.role;

      return token;
    },
  },
  adapter: FirestoreAdapter(adminDb),
  session: { strategy: 'jwt' },
  ...authConfig,
});
