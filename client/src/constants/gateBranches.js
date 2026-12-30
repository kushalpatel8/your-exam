export const GATE_BRANCHES = [
  { code: 'CSE', name: 'Computer Science & Information Technology' },
  { code: 'ECE', name: 'Electronics & Communication Engineering' },
  { code: 'EE', name: 'Electrical Engineering' },
  { code: 'ME', name: 'Mechanical Engineering' },
  { code: 'CE', name: 'Civil Engineering' },
  { code: 'IN', name: 'Instrumentation Engineering' },
  { code: 'CH', name: 'Chemical Engineering' },
  { code: 'BT', name: 'Biotechnology' },
  { code: 'MT', name: 'Metallurgical Engineering' },
  { code: 'XE', name: 'Engineering Sciences' },
  { code: 'XL', name: 'Life Sciences' },
  { code: 'AR', name: 'Architecture and Planning' },
  { code: 'AG', name: 'Agricultural Engineering' },
];

export const GATE_BRANCH_CODES = GATE_BRANCHES.map((b) => b.code);

export default GATE_BRANCHES;
