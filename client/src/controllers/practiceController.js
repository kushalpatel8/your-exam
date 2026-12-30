import { practiceService } from '../services/practiceService';

export async function createPracticeSession(params) {
  if (!params?.exam || !params?.subject?.trim()) {
    return {
      success: false,
      error: 'Exam and subject are required',
      status: 400,
    };
  }
  if (params.exam === 'GATE' && !params.branch) {
    return { success: false, error: 'GATE branch is required', status: 400 };
  }

  try {
    const data = await practiceService.generatePractice(params);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to create practice session',
      status: error?.status ?? 500,
    };
  }
}

export async function loadPracticeHistory(limit = 20) {
  try {
    const data = await practiceService.getPracticeHistory(limit);
    return { success: true, sessions: data.sessions || [], data };
  } catch (error) {
    return {
      success: false,
      sessions: [],
      error: error?.message || 'Failed to load practice history',
      status: error?.status ?? 500,
    };
  }
}

export async function loadPracticeSession(sessionId) {
  if (!sessionId) {
    return { success: false, error: 'Session ID is required', status: 400 };
  }

  try {
    const data = await practiceService.getPracticeSession(sessionId);
    return { success: true, session: data.session, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to load practice session',
      status: error?.status ?? 500,
    };
  }
}

export async function submitPracticeAnswers(sessionId, answers) {
  if (!sessionId) {
    return { success: false, error: 'Session ID is required', status: 400 };
  }
  if (!Array.isArray(answers)) {
    return { success: false, error: 'Answers must be an array', status: 400 };
  }

  try {
    const data = await practiceService.submitPractice(sessionId, answers);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to submit practice answers',
      status: error?.status ?? 500,
    };
  }
}

export const practiceController = {
  createPracticeSession,
  loadPracticeHistory,
  loadPracticeSession,
  submitPracticeAnswers,
};

export default practiceController;
