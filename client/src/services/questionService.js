import { apiGet } from './api';

export const getQuestions = (
  { exam, subject, topic, origin, limit = 20 },
  token
) =>
  apiGet('/api/questions/', {
    params: { exam, subject, topic, origin, limit },
    token,
  });

export const questionService = {
  getQuestions,
};

export default questionService;
