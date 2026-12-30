import { apiGet, apiPost } from './api';

export const generatePractice = (
  {
    exam,
    branch,
    subject,
    topic,
    difficulty = 'MEDIUM',
    question_count = 10,
    question_type,
  },
  token
) =>
  apiPost(
    '/api/practice/generate',
    {
      exam,
      branch,
      subject,
      topic,
      difficulty,
      question_count,
      question_type,
    },
    { token }
  );

export const getPracticeHistory = (limit = 20, token) =>
  apiGet('/api/practice/history', { params: { limit }, token });

export const getPracticeSession = (sessionId, token) =>
  apiGet(`/api/practice/${sessionId}`, { token });

export const submitPractice = (sessionId, answers, token) =>
  apiPost(`/api/practice/${sessionId}/submit`, { answers }, { token });

export const practiceService = {
  generatePractice,
  getPracticeHistory,
  getPracticeSession,
  submitPractice,
};

export default practiceService;
