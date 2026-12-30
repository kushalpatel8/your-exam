import { authService } from '../services/authService';
import { userService } from '../services/userService';

export function initAuthToken(getToken) {
  authService.registerAuthTokenGetter(getToken);
}

export async function getTokenSafely(getToken) {
  try {
    const token = await authService.getSessionToken(getToken);
    return { success: true, token };
  } catch (error) {
    return {
      success: false,
      token: null,
      error: error?.message || 'Failed to retrieve auth token',
    };
  }
}

export async function syncSignedInUser(clerkUser, preferences = {}) {
  if (!clerkUser) {
    return { success: false, error: 'Clerk user is required to sync profile' };
  }

  const email =
    clerkUser.primaryEmailAddress?.emailAddress ||
    clerkUser.emailAddresses?.[0]?.emailAddress;

  if (!email) {
    return { success: false, error: 'User email is missing from Clerk profile' };
  }

  const fullName =
    clerkUser.fullName ||
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
    null;

  try {
    const data = await userService.syncUserProfile({
      email,
      full_name: fullName,
      exam_preference: preferences.exam_preference || [],
      gate_branch: preferences.gate_branch || null,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to sync user profile',
      status: error?.status ?? 500,
    };
  }
}

export const authController = {
  initAuthToken,
  getTokenSafely,
  syncSignedInUser,
};

export default authController;
