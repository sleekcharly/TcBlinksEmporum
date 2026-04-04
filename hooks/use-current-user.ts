import { useSession } from 'next-auth/react';

/**
 * Custom React hook to retrieve the current authenticated user's session data.
 * Used primarily in client-side components.
 * 
 * @returns {Object | undefined} The user session object, or undefined if not logged in or loading.
 */
export const useCurrentUser = () => {
  const session = useSession();

  return session.data?.user;
};
