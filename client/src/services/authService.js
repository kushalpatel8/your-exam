import { setAuthTokenGetter } from './api';

export function registerAuthTokenGetter(getToken) {
  setAuthTokenGetter(getToken);
}

export async function getSessionToken(getToken) {
  if (typeof getToken !== 'function') return null;
  return await getToken();
}

export function buildAuthHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const authService = {
  registerAuthTokenGetter,
  getSessionToken,
  buildAuthHeaders,
};

export default authService;
