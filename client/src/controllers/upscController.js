import { aiService } from '../services/aiService';
import { practiceService } from '../services/practiceService';
import { pyqService } from '../services/pyqService';
import { searchService } from '../services/searchService';

export const UPSC_SUBJECTS = [
  'Polity & Governance',
  'Indian Economy',
  'Modern History',
  'Geography',
  'Environment & Ecology',
  'Science & Technology',
  'International Relations',
  'Ethics (GS-IV)',
];

export async function searchUpscTopic({ subject, topic, search_type = 'TOPIC' }) {
  if (!topic || !topic.trim()) {
    return { success: false, error: 'Topic is required', status: 400 };
  }

  try {
    const data = await searchService.searchTopic({
      exam: 'UPSC',
      subject: subject?.trim() || null,
      topic: topic.trim(),
      search_type,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'UPSC search failed',
      status: error?.status ?? 500,
    };
  }
}

export async function getUpscPyqsAndExpected({
  subject,
  topic,
  difficulty = 'MEDIUM',
  expected_question_count = 5,
  provider = 'gemini',
}) {
  if (!subject?.trim() || !topic?.trim()) {
    return { success: false, error: 'Subject and topic are required', status: 400 };
  }

  try {
    const data = await pyqService.fetchPYQsAndExpected({
      exam: 'UPSC',
      subject: subject.trim(),
      topic: topic.trim(),
      difficulty,
      expected_question_count,
      provider,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to load UPSC PYQs and expected questions',
      status: error?.status ?? 500,
    };
  }
}

export async function explainUpscTopic({ subject, topic, provider = 'gemini' }) {
  if (!subject?.trim() || !topic?.trim()) {
    return { success: false, error: 'Subject and topic are required', status: 400 };
  }

  try {
    const data = await aiService.explainTopic({
      exam: 'UPSC',
      subject: subject.trim(),
      topic: topic.trim(),
      provider,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to explain UPSC topic',
      status: error?.status ?? 500,
    };
  }
}

export async function startUpscPractice({
  subject,
  topic,
  difficulty = 'MEDIUM',
  question_count = 10,
}) {
  if (!subject?.trim()) {
    return { success: false, error: 'Subject is required', status: 400 };
  }

  try {
    const data = await practiceService.generatePractice({
      exam: 'UPSC',
      subject: subject.trim(),
      topic: topic?.trim() || subject.trim(),
      difficulty,
      question_count,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to start UPSC practice session',
      status: error?.status ?? 500,
    };
  }
}

export const upscController = {
  UPSC_SUBJECTS,
  searchUpscTopic,
  getUpscPyqsAndExpected,
  explainUpscTopic,
  startUpscPractice,
};

export default upscController;
