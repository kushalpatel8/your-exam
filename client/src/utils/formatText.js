export function normalizeWhitespace(text) {
  if (!text) return '';
  return String(text).trim().replace(/\s+/g, ' ');
}

export function truncateText(text, maxLength = 140) {
  const clean = normalizeWhitespace(text);
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}...`;
}

export function capitalize(text) {
  if (!text) return '';
  const str = String(text).trim();
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function formatExamLabel(exam, branch) {
  if (!exam) return '';
  const upperExam = String(exam).toUpperCase();
  if (upperExam === 'GATE' && branch) {
    return `GATE ${String(branch).toUpperCase()}`;
  }
  return upperExam;
}
