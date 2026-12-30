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

export const searchByImage = ({ file, exam = 'UPSC', branch, subject }, token) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('exam', exam);
  if (branch) formData.append('branch', branch);
  if (subject) formData.append('subject', subject);
  return apiPost('/api/search/by-image', formData, { token });
};

export const searchService = {
  searchTopic,
  searchByImage,
  getSearchHistory,
  clearSearchHistory,
};

export default searchService;
