import { useCallback, useEffect, useState } from 'react';
import { authController } from '../controllers/authController.js';
import { userController } from '../controllers/userController.js';
import { useAuth } from './useAuth';

export function useUser({ autoLoad = true } = {}) {
  const { isLoaded, isSignedIn, clerkUser, getToken } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshProfile = useCallback(async () => {
    if (!isSignedIn) {
      setProfile(null);
      return { success: false, error: 'Not signed in' };
    }

    setLoading(true);
    setError(null);
    authController.initAuthToken(getToken);

    let res = await userController.fetchUserProfile();

    // First-time Clerk users may not exist in MongoDB yet; sync them automatically.
    if (!res.success && res.status === 404 && clerkUser) {
      const syncRes = await authController.syncSignedInUser(clerkUser);
      if (syncRes.success) {
        res = {
          success: true,
          user: syncRes.data?.user ?? null,
          data: syncRes.data,
        };
      }
    }

    if (res.success) {
      setProfile(res.user);
    } else {
      setError(res.error || 'Failed to load profile');
    }

    setLoading(false);
    return res;
  }, [isSignedIn, clerkUser, getToken]);

  const updateProfile = useCallback(
    async (updates) => {
      setLoading(true);
      setError(null);
      authController.initAuthToken(getToken);

      const res = await userController.saveUserProfile(updates);
      if (res.success) {
        setProfile(res.user);
      } else {
        setError(res.error || 'Failed to update profile');
      }

      setLoading(false);
      return res;
    },
    [getToken]
  );

  const syncProfile = useCallback(
    async (preferences = {}) => {
      setLoading(true);
      setError(null);
      authController.initAuthToken(getToken);

      const res = await authController.syncSignedInUser(clerkUser, preferences);
      if (res.success) {
        setProfile(res.data?.user ?? null);
      } else {
        setError(res.error || 'Failed to sync profile');
      }

      setLoading(false);
      return res;
    },
    [clerkUser, getToken]
  );

  useEffect(() => {
    if (!autoLoad || !isLoaded || !isSignedIn) return;
    let cancelled = false;

    const load = async () => {
      const res = await refreshProfile();
      if (cancelled && !res?.success) return;
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [autoLoad, isLoaded, isSignedIn, refreshProfile]);

  return {
    profile: isSignedIn ? profile : null,
    clerkUser,
    isLoaded,
    isSignedIn,
    loading,
    error,
    refreshProfile,
    updateProfile,
    syncProfile,
  };
}

export default useUser;
