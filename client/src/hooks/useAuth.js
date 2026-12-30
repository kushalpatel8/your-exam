import { useCallback, useEffect } from 'react';
import { useAuth as useClerkAuth, useUser as useClerkUser } from '@clerk/react';
import { authController } from '../controllers/authController.js';

export function useAuth() {
  const { isLoaded, isSignedIn, userId, getToken, signOut } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();

  useEffect(() => {
    authController.initAuthToken(getToken);
  }, [getToken]);

  const getAccessToken = useCallback(async () => {
    const res = await authController.getTokenSafely(getToken);
    return res.success ? res.token : null;
  }, [getToken]);

  return {
    isLoaded,
    isSignedIn,
    userId,
    clerkUser,
    getToken,
    getAccessToken,
    signOut,
  };
}

export default useAuth;
