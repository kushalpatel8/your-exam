export const EXAMS = {
  UPSC: 'UPSC',
  GATE: 'GATE',
  JEE: 'JEE',
  NEET: 'NEET',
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
  {
    id: EXAMS.JEE,
    label: 'JEE',
    fullName: 'JEE Main & Advanced',
    description: 'Physics, Chemistry & Mathematics (MCQ & Numerical)',
  },
  {
    id: EXAMS.NEET,
    label: 'NEET UG',
    fullName: 'National Eligibility cum Entrance Test',
    description: 'Physics, Chemistry & Biology (Botany & Zoology)',
  },
];

export const DIFFICULTY_LEVELS = ['EASY', 'MEDIUM', 'HARD'];

export const QUESTION_ORIGINS = {
  PYQ: 'PYQ',
  AI_EXPECTED: 'AI_EXPECTED',
};

export const QUESTION_TYPES = ['MCQ', 'MSQ', 'NAT', 'DESCRIPTIVE'];

export const AI_PROVIDERS = ['groq', 'openai'];
