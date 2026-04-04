import { adminDb } from './firebase-admin';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generates and stores a new verification token for the provided email.
 * Uses atomic writes with the email as the document ID to prevent race conditions.
 * 
 * @param {string} email - The email address to generate the verification token for.
 * @returns {Promise<Object>} The newly generated verification token object.
 */
export const generateVerificationToken = async (email: string) => {
  const token = uuidv4();
  const expires = new Date(new Date().getTime() + 3600 * 1000);

  // Set ref for verification token using the email as the document ID for atomic overwrites
  const verificationTokenRef = adminDb.collection('verificationToken').doc(email);

  await verificationTokenRef.set({
    id: email,
    email,
    token: token,
    expires: expires.toISOString(), // Firestore prefers ISO strings or timestamps, simplify
  });

  const verificationToken = {
    id: email,
    email,
    token,
    expires,
  };

  return verificationToken;
};

/**
 * Generates and stores a new password reset token for the provided email.
 * Uses atomic writes with the email as the document ID to prevent race conditions.
 * 
 * @param {string} email - The email address to generate the password reset token for.
 * @returns {Promise<Object>} The newly generated password reset token object.
 */
export const generatePasswordResetToken = async (email: string) => {
  const token = uuidv4();
  const expires = new Date(new Date().getTime() + 3600 * 1000);

  // Set ref for password reset token using the email as the document ID
  const passwordResetTokenRef = adminDb.collection('passwordResetToken').doc(email);

  await passwordResetTokenRef.set({
    id: email,
    email,
    token,
    expires: expires.toISOString(),
  });

  const passwordResetToken = {
    id: email,
    email,
    token,
    expires,
  };

  return passwordResetToken;
};
