export const UPSC_SUBJECTS = [
  'Polity & Governance',
  'Indian Economy',
  'Modern History',
  'Ancient & Medieval History',
  'Geography',
  'Environment & Ecology',
  'Science & Technology',
  'International Relations',
  'Ethics (GS-IV)',
  'CSAT',
];

export const DEFAULT_GATE_SUBJECTS = [
  'Engineering Mathematics',
  'General Aptitude',
  'Core Subject',
];

export const GATE_SUBJECTS_BY_BRANCH = {
  CSE: [
    'Algorithms',
    'Data Structures',
    'Operating Systems',
    'Database Management Systems',
    'Computer Networks',
    'Theory of Computation',
    'Compiler Design',
    'Digital Logic',
    'Computer Organization & Architecture',
    'Discrete Mathematics',
    'Engineering Mathematics',
    'General Aptitude',
  ],
  ECE: [
    'Signals and Systems',
    'Control Systems',
    'Analog Circuits',
    'Digital Circuits',
    'Electronic Devices',
    'Communications',
    'Electromagnetics',
    'Network Theory',
    'Engineering Mathematics',
    'General Aptitude',
  ],
  EE: [
    'Electric Circuits',
    'Power Systems',
    'Electrical Machines',
    'Power Electronics',
    'Control Systems',
    'Signals and Systems',
    'Analog and Digital Electronics',
    'Engineering Mathematics',
    'General Aptitude',
  ],
  ME: [
    'Thermodynamics',
    'Fluid Mechanics',
    'Strength of Materials',
    'Theory of Machines',
    'Heat Transfer',
    'Manufacturing Engineering',
    'Machine Design',
    'Engineering Mathematics',
    'General Aptitude',
  ],
  CE: [
    'Structural Analysis',
    'Geotechnical Engineering',
    'Fluid Mechanics',
    'Environmental Engineering',
    'Transportation Engineering',
    'Surveying',
    'Reinforced Concrete Structures',
    'Engineering Mathematics',
    'General Aptitude',
  ],
};

export const JEE_SUBJECTS = [
  'Physics',
  'Chemistry',
  'Mathematics',
];

export const NEET_SUBJECTS = [
  'Physics',
  'Chemistry',
  'Biology (Botany)',
  'Biology (Zoology)',
];

export function getSubjectsForExam(exam, branch = 'CSE') {
  if (exam === 'UPSC') return UPSC_SUBJECTS;
  if (exam === 'JEE') return JEE_SUBJECTS;
  if (exam === 'NEET') return NEET_SUBJECTS;
  if (exam === 'GATE') {
    const code = (branch || 'CSE').toUpperCase();
    return GATE_SUBJECTS_BY_BRANCH[code] || DEFAULT_GATE_SUBJECTS;
  }
  return [];
}
