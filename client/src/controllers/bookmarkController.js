import { bookmarkService } from '../services/bookmarkService';

export async function addBookmark(payload) {
  const { question_text, exam, subject, topic, question_origin } = payload || {};
  if (!question_text || !exam || !subject || !topic || !question_origin) {
    return {
      success: false,
      error: 'Missing required bookmark fields',
      status: 400,
    };
  }

  try {
    const data = await bookmarkService.createBookmark(payload);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to save bookmark',
      status: error?.status ?? 500,
    };
  }
}

export async function listBookmarks(limit = 50) {
  try {
    const data = await bookmarkService.getBookmarks(limit);
    return { success: true, bookmarks: data.bookmarks || [], data };
  } catch (error) {
    return {
      success: false,
      bookmarks: [],
      error: error?.message || 'Failed to load bookmarks',
      status: error?.status ?? 500,
    };
  }
}

export async function removeBookmark(bookmarkId) {
  if (!bookmarkId) {
    return { success: false, error: 'Bookmark ID is required', status: 400 };
  }

  try {
    const data = await bookmarkService.deleteBookmark(bookmarkId);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to delete bookmark',
      status: error?.status ?? 500,
    };
  }
}

export const bookmarkController = {
  addBookmark,
  listBookmarks,
  removeBookmark,
};

export default bookmarkController;
