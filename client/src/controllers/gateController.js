import { aiService } from '../services/aiService';
import { practiceService } from '../services/practiceService';
import { pyqService } from '../services/pyqService';
import { searchService } from '../services/searchService';

export const GATE_BRANCHES = [
  'CSE',
  'ECE',
  'EE',
  'ME',
  'CE',
  'IN',
  'CH',
  'BT',
  'MT',
  'XE',
  'XL',
  'AR',
  'AG',
];

function normalizeBranch(branch) {
  const clean = (branch || '').trim().toUpperCase();
  if (!clean || !GATE_BRANCHES.includes(clean)) {
    return null;
  }
  return clean;
}

export async function searchGateTopic({
  branch,
  subject,
  topic,
  search_type = 'TOPIC',
}) {
  const normalizedBranch = normalizeBranch(branch);
  if (!normalizedBranch) {
    return { success: false, error: 'Valid GATE branch is required', status: 400 };
  }
  if (!topic || !topic.trim()) {
    return { success: false, error: 'Topic is required', status: 400 };
  }

  try {
    const data = await searchService.searchTopic({
      exam: 'GATE',
      branch: normalizedBranch,
      subject: subject?.trim() || null,
      topic: topic.trim(),
      search_type,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'GATE search failed',
      status: error?.status ?? 500,
    };
  }
}

export async function getGatePyqsAndExpected({
  branch,
  subject,
  topic,
  difficulty = 'MEDIUM',
  expected_question_count = 5,
  provider = 'gemini',
}) {
  const normalizedBranch = normalizeBranch(branch);
  if (!normalizedBranch) {
    return { success: false, error: 'Valid GATE branch is required', status: 400 };
  }
  if (!subject?.trim() || !topic?.trim()) {
    return { success: false, error: 'Subject and topic are required', status: 400 };
  }

  try {
    const data = await pyqService.fetchPYQsAndExpected({
      exam: 'GATE',
      branch: normalizedBranch,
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
      error: error?.message || 'Failed to load GATE PYQs and expected questions',
      status: error?.status ?? 500,
    };
  }
}

export async function explainGateTopic({
  branch,
  subject,
  topic,
  provider = 'gemini',
}) {
  const normalizedBranch = normalizeBranch(branch);
  if (!normalizedBranch) {
    return { success: false, error: 'Valid GATE branch is required', status: 400 };
  }
  if (!subject?.trim() || !topic?.trim()) {
    return { success: false, error: 'Subject and topic are required', status: 400 };
  }

  try {
    const data = await aiService.explainTopic({
      exam: 'GATE',
      branch: normalizedBranch,
      subject: subject.trim(),
      topic: topic.trim(),
      provider,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to explain GATE topic',
      status: error?.status ?? 500,
    };
  }
}

export async function startGatePractice({
  branch,
  subject,
  topic,
  difficulty = 'MEDIUM',
  question_count = 10,
  question_type,
}) {
  const normalizedBranch = normalizeBranch(branch);
  if (!normalizedBranch) {
    return { success: false, error: 'Valid GATE branch is required', status: 400 };
  }
  if (!subject?.trim()) {
    return { success: false, error: 'Subject is required', status: 400 };
  }

  try {
    const data = await practiceService.generatePractice({
      exam: 'GATE',
      branch: normalizedBranch,
      subject: subject.trim(),
      topic: topic?.trim() || subject.trim(),
      difficulty,
      question_count,
      question_type,
    });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Failed to start GATE practice session',
      status: error?.status ?? 500,
    };
  }
}

export const gateController = {
  GATE_BRANCHES,
  searchGateTopic,
  getGatePyqsAndExpected,
  explainGateTopic,
  startGatePractice,
};

export default gateController;
