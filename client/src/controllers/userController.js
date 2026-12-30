import { userService } from '../services/userService';

export async function fetchUserProfile() {
  try {
    const data = await userService.getMyProfile();
    return { success: true, user: data.user, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to load user profile',
      status: error?.status ?? 500,
    };
  }
}

export async function saveUserProfile(updates) {
  if (!updates || Object.keys(updates).length === 0) {
    return { success: false, error: 'No profile updates provided', status: 400 };
  }

  try {
    const data = await userService.updateMyProfile(updates);
    return { success: true, user: data.user, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to update user profile',
      status: error?.status ?? 500,
    };
  }
}

export async function syncProfile(payload) {
  try {
    const data = await userService.syncUserProfile(payload);
    return { success: true, user: data.user, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to sync user profile',
      status: error?.status ?? 500,
    };
  }
}

export const userController = {
  fetchUserProfile,
  saveUserProfile,
  syncProfile,
};

export default userController;
