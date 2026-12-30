import { apiPost } from './api';

export const generateAIQuestions = (
  {
    exam,
    branch,
    subject,
    topic,
    provider = 'gemini',
    include_pyq = true,
    include_expected = true,
    difficulty = 'MEDIUM',
    expected_question_count = 5,
  },
  token
) =>
  apiPost(
    '/api/ai/generate',
    {
      exam,
      branch,
      subject,
      topic,
      provider,
      include_pyq,
      include_expected,
      difficulty,
      expected_question_count,
    },
    { token }
  );

export const explainTopic = (
  { exam, branch, subject, topic, provider = 'gemini' },
  token
) =>
  apiPost(
    '/api/ai/explain',
    { exam, branch, subject, topic, provider },
    { token }
  );

export const aiService = {
  generateAIQuestions,
  explainTopic,
};

export default aiService;
