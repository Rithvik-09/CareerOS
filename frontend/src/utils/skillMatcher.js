const SKILL_EQUIVALENTS = {
  javascript: ['javascript', 'js', 'es6'],
  typescript: ['typescript', 'ts'],
  html: ['html', 'html5', 'html/css'],
  css: ['css', 'css3', 'html/css'],
  'rest apis': ['rest apis', 'rest api', 'restful apis', 'rest'],
  postgresql: ['postgresql', 'postgres'],
  'machine learning': ['machine learning', 'ml'],
  'data visualization': ['data visualization', 'visualization', 'power bi', 'tableau'],
  'ci/cd': ['ci/cd', 'cicd', 'github actions'],
  'owasp top 10': ['owasp top 10', 'owasp', 'web security'],
  'ui design': ['ui design', 'ui/ux', 'figma'],
};

/**
 * Checks whether a student has selected a required skill using exact/alias matching
 * so unrelated skills (e.g. "Java" vs "JavaScript") never falsely match.
 */
export function studentHasSkill(studentSkills = [], requiredSkill = '') {
  const req = requiredSkill.toLowerCase().trim();
  if (!req) return false;

  const normalizedOwned = studentSkills
    .map((skill) => String(skill).toLowerCase().trim())
    .filter(Boolean);

  const reqForms = new Set(SKILL_EQUIVALENTS[req] || [req]);

  return normalizedOwned.some((owned) => {
    if (reqForms.has(owned)) return true;
    const ownedForms = SKILL_EQUIVALENTS[owned];
    return ownedForms ? ownedForms.includes(req) : false;
  });
}

/**
 * Normalizes spacing and common display typos (e.g. "Enginnering" -> "Engineering")
 * without mutating the student's raw form values.
 */
export function normalizeDisplayText(text = '') {
  return String(text)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\bEnginner([a-z]*)\b/g, 'Engineer$1')
    .replace(/\benginner([a-z]*)\b/gi, 'engineer$1');
}

/**
 * Expands standalone "GSoC" or "Google Summer of Code" consistently into
 * "Google Summer of Code (GSoC)" for display without mutating stored input.
 */
export function formatGoalDisplay(rawGoal = '') {
  const normalized = normalizeDisplayText(rawGoal);
  if (!normalized) return '';
  return normalized.replace(
    /(?:google\s+summer\s+of\s+code(?:\s*\(\s*gsoc\s*\))?|(?<![a-z])gsoc(?![a-z])|g\.s\.o\.c\.?)/gi,
    'Google Summer of Code (GSoC)'
  );
}
