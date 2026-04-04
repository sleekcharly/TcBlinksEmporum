'use server';

import { UserRole } from '@/lib';
import { currentRole } from '@/lib/auth';

/**
 * Next.js server action to verify if the currently authenticated user has ADMIN privileges.
 * 
 * @returns {Promise<{success?: string, error?: string}>} Admin status message.
 */
export const admin = async () => {
  const role = await currentRole();

  if (role === UserRole.ADMIN) {
    return { success: 'Allowed server action!' };
  }

  return { error: 'Forbidden server action!' };
};
