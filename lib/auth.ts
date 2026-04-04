import { auth } from '@/auth';

/**
 * Retrieves the currently authenticated user from the session.
 * 
 * @returns {Promise<User | undefined>} The user object if authenticated, otherwise undefined.
 */
export const currentUser = async () => {
  const session = await auth();

  return session?.user;
};

/**
 * Retrieves the role of the currently authenticated user from the session.
 * 
 * @returns {Promise<string | undefined>} The user's role if authenticated, otherwise undefined.
 */
export const currentRole = async () => {
  const session = await auth();

  return session?.user.role;
};
