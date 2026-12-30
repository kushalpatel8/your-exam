import { aiService } from '../services/aiService';

export async function generateQuestions(params) {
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
    const data = await aiService.generateAIQuestions(params);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'AI question generation failed',
      status: error?.status ?? 500,
    };
  }
}

export async function explainConcept(params) {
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
    const data = await aiService.explainTopic(params);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'AI explanation failed',
      status: error?.status ?? 500,
    };
  }
}

export const aiController = {
  generateQuestions,
  explainConcept,
};

export default aiController;
