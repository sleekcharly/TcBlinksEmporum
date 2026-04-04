'use server';

import { getPasswordResetTokenByTokenRef } from '@/data/Token';
import { getUserByEmailRef } from '@/data/User';
import { NewPasswordSchema } from '@/schemas';
import { adminDb } from '@/lib/firebase-admin';
import * as z from 'zod';
import bcrypt from 'bcryptjs';

/**
 * Next.js server action to update a user's password using a valid reset token.
 * Validates token existence and expiry, updates the user document with the hashed new password,
 * and deletes the used reset token from Firestore.
 * 
 * @param {z.infer<typeof NewPasswordSchema>} values - Form data containing the new password.
 * @param {string | null} token - The reset token string passed from URL params.
 * @returns {Promise<{error?: string, success?: string}>} Status message.
 */
export const newPassword = async (
  values: z.infer<typeof NewPasswordSchema>,
  token?: string | null,
) => {
  if (!token) {
    return { error: 'Missing token!' };
  }

  const validatedFields = NewPasswordSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: 'Invalid fields!' };
  }

  const { password } = validatedFields.data;

  // get token snapshot
  const tokenSnapshot = await getPasswordResetTokenByTokenRef(token);

  if (tokenSnapshot.empty) {
    return { error: 'Invalid token!' };
  }

  const existingTokenDoc = tokenSnapshot.docs[0];
  const existingToken = existingTokenDoc.data();

  const hasExpired = new Date(existingToken.expires) < new Date();

  if (hasExpired) {
    return { error: 'Token has expired!' };
  }

  const userSnapshot = await getUserByEmailRef(existingToken.email);

  if (userSnapshot.empty) {
    return { error: 'Email does not exist!' };
  }

  const existingUserDoc = userSnapshot.docs[0];

  const hashedPassword = await bcrypt.hash(password, 10);

  // update user document using Admin SDK
  await adminDb.collection('users').doc(existingUserDoc.id).update({
    password: hashedPassword,
  });

  // delete password reset token using Admin SDK
  await adminDb.collection('passwordResetToken').doc(existingTokenDoc.id).delete();

  return { success: 'Password updated successfully!' };
};
