'use server';

import { sendPasswordResetEmail } from '@/components/mail/reset-email/send-password-reset-email';
import { getUserByEmailRef } from '@/data/User';
import { generatePasswordResetToken } from '@/lib/tokens';
import { ResetSchema } from '@/schemas';
import { getDocs } from 'firebase/firestore';
import * as z from 'zod';

/**
 * Next.js server action to trigger a password reset flow.
 * Validates the email, queries the user, generates a reset token, and sends an email.
 * 
 * @param {z.infer<typeof ResetSchema>} values - Form data containing the email.
 * @returns {Promise<{error?: string, success?: string}>} Status message indicating if the email was sent or failed.
 */
export const reset = async (values: z.infer<typeof ResetSchema>) => {
  // form validation
  const validatedFields = ResetSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: 'Invalid email!' };
  }

  const { email } = validatedFields.data;

  const querySnapshot = await getDocs(getUserByEmailRef(email));

  if (querySnapshot.empty) {
    return { error: 'Email not found!' };
  }

  const passwordResetToken = await generatePasswordResetToken(email);

  await sendPasswordResetEmail(
    passwordResetToken.email,
    passwordResetToken.token,
  );

  return { success: 'Reset email sent' };
};
