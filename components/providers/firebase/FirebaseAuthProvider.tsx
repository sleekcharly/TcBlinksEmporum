'use client';

import { auth } from '@/lib/firebase';
import { signInWithCustomToken } from 'firebase/auth';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';

type Props = { children: React.ReactNode };

/**
 * Synchronizes the Firebase client authentication state with the NextAuth session.
 *
 * This function is triggered whenever the NextAuth session changes.
 * It exchanges the custom Firebase token (provided by NextAuth) for an active
 * Firebase client session, ensuring that Firebase SDKs (like Firestore, Auth)
 * on the frontend can operate seamlessly with the authenticated user.
 *
 * @param {Session} session - The NextAuth session object containing the firebaseToken.
 */
async function syncFirebaseAuth(session: Session) {
  if (session && session.firebaseToken) {
    try {
      await signInWithCustomToken(auth, session.firebaseToken);
    } catch (error) {
      console.error('Error signing in with custom token: ', error);
    }
  } else {
    auth.signOut();
  }
}

/**
 * A React Context Provider that bridges NextAuth.js authentication with Firebase client SDKs.
 *
 * This component wraps the application and listens for changes in the NextAuth session.
 * When a user logs in, it uses the custom Firebase token from the session to sign in
 * the user to Firebase, enabling the use of Firebase services (Firestore, Storage, etc.)
 * with the authenticated user's identity.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The child components to wrap with the provider.
 */
function FirebaseAuthProvider({ children }: Props) {
  // get the session from the client
  const { data: session } = useSession();

  /**
   * Effect hook to synchronize Firebase authentication with the NextAuth session.
   *
   * This effect runs whenever the `session` object changes.
   * It calls `syncFirebaseAuth` to either sign in the user with a custom token
   * or sign them out if the session is no longer available.
   */
  useEffect(() => {
    if (!session) return;

    /**
     * Calls the syncFirebaseAuth function to update the Firebase authentication state.
     */
    syncFirebaseAuth(session);
  }, [session]);

  return <>{children}</>;
}

export default FirebaseAuthProvider;
