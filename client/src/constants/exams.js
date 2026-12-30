export const EXAMS = {
  UPSC: 'UPSC',
  GATE: 'GATE',
};

export const EXAM_OPTIONS = [
  {
    id: EXAMS.UPSC,
    label: 'UPSC CSE',
    fullName: 'UPSC Civil Services Examination',
    description: 'Prelims & Mains (GS I–IV), CSAT, and Current Affairs',
  },
  {
    id: EXAMS.GATE,
    label: 'GATE',
    fullName: 'Graduate Aptitude Test in Engineering',
    description: 'Core engineering subjects, Engineering Math & Aptitude',
  },
];

export const DIFFICULTY_LEVELS = ['EASY', 'MEDIUM', 'HARD'];

export const QUESTION_ORIGINS = {
  PYQ: 'PYQ',
  AI_EXPECTED: 'AI_EXPECTED',
};

export const QUESTION_TYPES = ['MCQ', 'MSQ', 'NAT', 'DESCRIPTIVE'];

export const AI_PROVIDERS = ['gemini', 'openai'];
