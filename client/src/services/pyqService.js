import { generateAIQuestions } from './aiService';
import { getQuestions } from './questionService';

export const fetchRelatedPYQs = (
  { exam, branch, subject, topic, provider = 'gemini', difficulty = 'MEDIUM' },
  token
) =>
  generateAIQuestions(
    {
      exam,
      branch,
      subject,
      topic,
      provider,
      include_pyq: true,
      include_expected: false,
      difficulty,
    },
    token
  );

export const fetchPYQsAndExpected = (
  {
    exam,
    branch,
    subject,
    topic,
    provider = 'gemini',
    difficulty = 'MEDIUM',
    expected_question_count = 5,
  },
  token
) =>
  generateAIQuestions(
    {
      exam,
      branch,
      subject,
      topic,
      provider,
      include_pyq: true,
      include_expected: true,
      difficulty,
      expected_question_count,
    },
    token
  );

export const getCachedPYQs = ({ exam, subject, topic, limit = 20 }, token) =>
  getQuestions({ exam, subject, topic, origin: 'PYQ', limit }, token);

export const pyqService = {
  fetchRelatedPYQs,
  fetchPYQsAndExpected,
  getCachedPYQs,
};

export default pyqService;
