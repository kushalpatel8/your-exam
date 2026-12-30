import { apiDelete, apiGet, apiPost } from './api';

export const createBookmark = (
  {
    question_id,
    question_text,
    exam,
    subject,
    topic,
    question_origin,
    source_url,
  },
  token
) =>
  apiPost(
    '/api/bookmarks/',
    {
      question_id,
      question_text,
      exam,
      subject,
      topic,
      question_origin,
      source_url,
    },
    { token }
  );

export const getBookmarks = (limit = 50, token) =>
  apiGet('/api/bookmarks/', { params: { limit }, token });

export const deleteBookmark = (bookmarkId, token) =>
  apiDelete(`/api/bookmarks/${bookmarkId}`, { token });

export const bookmarkService = {
  createBookmark,
  getBookmarks,
  deleteBookmark,
};

export default bookmarkService;
