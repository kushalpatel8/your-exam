import { apiDelete, apiGet, apiPost } from './api';

export const searchTopic = (
  { exam, branch, subject, topic, search_type = 'TOPIC' },
  token
) =>
  apiPost(
    '/api/search/',
    { exam, branch, subject, topic, search_type },
    { token }
  );

export const getSearchHistory = (limit = 20, token) =>
  apiGet('/api/search/history', { params: { limit }, token });

export const clearSearchHistory = (token) =>
  apiDelete('/api/search/history', { token });

export const searchService = {
  searchTopic,
  getSearchHistory,
  clearSearchHistory,
};

export default searchService;
