import { pyqService } from '../services/pyqService';
import { questionService } from '../services/questionService';

export async function getRelatedPyqs(params) {
  const { exam, branch, subject, topic } = params || {};
  if (!exam || !subject?.trim() || !topic?.trim()) {
    return {
      success: false,
      error: 'Exam, subject, and topic are required',
      status: 400,
    };
  }
  if (exam === 'GATE' && !branch) {
    return { success: false, error: 'GATE branch is required', status: 400 };
  }

  try {
    const data = await pyqService.fetchRelatedPYQs(params);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to fetch related PYQs',
      status: error?.status ?? 500,
    };
  }
}

export async function getPyqsWithExpected(params) {
  const { exam, branch, subject, topic } = params || {};
  if (!exam || !subject?.trim() || !topic?.trim()) {
    return {
      success: false,
      error: 'Exam, subject, and topic are required',
      status: 400,
    };
  }
  if (exam === 'GATE' && !branch) {
    return { success: false, error: 'GATE branch is required', status: 400 };
  }

  try {
    const data = await pyqService.fetchPYQsAndExpected(params);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to fetch PYQs and expected questions',
      status: error?.status ?? 500,
    };
  }
}

export async function getCachedPyqs(params) {
  if (!params?.exam) {
    return { success: false, error: 'Exam is required', status: 400 };
  }

  try {
    const data = await pyqService.getCachedPYQs(params);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to fetch cached PYQs',
      status: error?.status ?? 500,
    };
  }
}

export async function getCachedQuestions(params) {
  if (!params?.exam) {
    return { success: false, error: 'Exam is required', status: 400 };
  }

  try {
    const data = await questionService.getQuestions(params);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to fetch cached questions',
      status: error?.status ?? 500,
    };
  }
}

export const pyqController = {
  getRelatedPyqs,
  getPyqsWithExpected,
  getCachedPyqs,
  getCachedQuestions,
};

export default pyqController;
