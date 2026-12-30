import { bookmarkService } from '../services/bookmarkService';
import { practiceService } from '../services/practiceService';
import { searchService } from '../services/searchService';
import { userService } from '../services/userService';

export async function loadDashboardData({
  historyLimit = 10,
  bookmarkLimit = 10,
  practiceLimit = 10,
} = {}) {
  const [profileRes, searchRes, bookmarkRes, practiceRes] =
    await Promise.allSettled([
      userService.getMyProfile(),
      searchService.getSearchHistory(historyLimit),
      bookmarkService.getBookmarks(bookmarkLimit),
      practiceService.getPracticeHistory(practiceLimit),
    ]);

  const errors = {};
  if (profileRes.status === 'rejected') errors.profile = profileRes.reason?.message;
  if (searchRes.status === 'rejected') errors.searchHistory = searchRes.reason?.message;
  if (bookmarkRes.status === 'rejected') errors.bookmarks = bookmarkRes.reason?.message;
  if (practiceRes.status === 'rejected') errors.practiceHistory = practiceRes.reason?.message;

  return {
    success: Object.keys(errors).length === 0,
    profile: profileRes.status === 'fulfilled' ? profileRes.value.user : null,
    searchHistory: searchRes.status === 'fulfilled' ? searchRes.value.history || [] : [],
    bookmarks: bookmarkRes.status === 'fulfilled' ? bookmarkRes.value.bookmarks || [] : [],
    practiceHistory:
      practiceRes.status === 'fulfilled' ? practiceRes.value.sessions || [] : [],
    errors,
  };
}

export const dashboardController = {
  loadDashboardData,
};

export default dashboardController;
