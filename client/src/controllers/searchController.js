import { searchService } from '../services/searchService';

export async function runSearch(params) {
  const { exam, branch, topic } = params || {};
  if (!exam) {
    return { success: false, error: 'Exam is required', status: 400 };
  }
  if (exam === 'GATE' && !branch) {
    return { success: false, error: 'GATE branch is required', status: 400 };
  }
  if (!topic || topic.trim().length < 2) {
    return {
      success: false,
      error: 'Topic must be at least 2 characters',
      status: 400,
    };
  }

  try {
    const data = await searchService.searchTopic({
      ...params,
      topic: topic.trim(),
    });
    return { success: true, results: data.results || [], data };
  } catch (error) {
    return {
      success: false,
      results: [],
      error: error?.message || 'Search failed',
      status: error?.status ?? 500,
    };
  }
}

export async function loadSearchHistory(limit = 20) {
  try {
    const data = await searchService.getSearchHistory(limit);
    return { success: true, history: data.history || [], data };
  } catch (error) {
    return {
      success: false,
      history: [],
      error: error?.message || 'Failed to load search history',
      status: error?.status ?? 500,
    };
  }
}

export async function removeSearchHistory() {
  try {
    const data = await searchService.clearSearchHistory();
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to clear search history',
      status: error?.status ?? 500,
    };
  }
}

export async function runImageSearch({ file, exam = 'UPSC', branch, subject }) {
  if (!file) {
    return { success: false, error: 'Please select a photo to search', status: 400 };
  }
  if (exam === 'GATE' && !branch) {
    return { success: false, error: 'GATE branch is required', status: 400 };
  }

  try {
    const data = await searchService.searchByImage({ file, exam, branch, subject });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Photo search failed',
      status: error?.status ?? 500,
    };
  }
}

export const searchController = {
  runSearch,
  runImageSearch,
  loadSearchHistory,
  removeSearchHistory,
};

export default searchController;
