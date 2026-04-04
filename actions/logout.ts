'use server';

import { signOut } from '@/auth';

/**
 * Next.js server action to log out the currently authenticated user.
 * Ends the Auth.js session.
 */
export const logout = async () => {
  await signOut();
};
