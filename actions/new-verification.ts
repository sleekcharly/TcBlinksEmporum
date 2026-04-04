'use server';

import { getVerificationTokenByTokenRef } from '@/data/Token';
import { getUserByEmailRef } from '@/data/User';
import { adminDb } from '@/lib/firebase-admin';

/**
 * Next.js server action to handle user email verification.
 * Checks the token existence and expiry, updates the user's emailVerified field,
 * and deletes the token from Firestore.
 * 
 * @param {string} token - The verification token string from the URL params.
 * @returns {Promise<{error?: string, success?: string}>} Verification status message.
 */
export const newVerification = async (token: string) => {
  const tokenSnapshot = await getVerificationTokenByTokenRef(token);

  if (tokenSnapshot.empty) {
    return { error: 'Token does not exist!' };
  }

  const existingTokenDoc = tokenSnapshot.docs[0];
  const existingToken = existingTokenDoc.data();

  // check if token has expired
  const hasExpired = new Date(existingToken.expires) < new Date();

  if (hasExpired) {
    return { error: 'Token has expired!' };
  }

  // get token user
  const userSnapshot = await getUserByEmailRef(existingToken.email);

  if (userSnapshot.empty) {
    return { error: 'Email does not exist!' };
  }

  const existingUserDoc = userSnapshot.docs[0];

  // update user document
  await adminDb.collection('users').doc(existingUserDoc.id).update({
    emailVerified: new Date().toISOString(),
    email: existingToken.email,
  });

  // delete token
  await adminDb.collection('verificationToken').doc(existingTokenDoc.id).delete();

  return { success: 'Email verified!' };
};
