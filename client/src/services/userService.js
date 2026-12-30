import { apiGet, apiPatch, apiPost } from './api';

export const syncUserProfile = (payload, token) =>
  apiPost('/api/users/sync', payload, { token });

export const getMyProfile = (token) =>
  apiGet('/api/users/me', { token });

export const updateMyProfile = (updates, token) =>
  apiPatch('/api/users/me', updates, { token });

export const userService = {
  syncUserProfile,
  getMyProfile,
  updateMyProfile,
};

export default userService;
