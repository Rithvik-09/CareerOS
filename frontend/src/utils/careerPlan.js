import { studentHasSkill } from './skillMatcher';

/** Splits a target career's required skills into matched and missing lists. */
export function computeSkillGap(studentSkills = [], career) {
  const required = career?.requiredSkills || [];
  const matched = required.filter((s) => studentHasSkill(studentSkills, s));
  const missing = required.filter((s) => !studentHasSkill(studentSkills, s));
  const readiness = required.length ? Math.round((matched.length / required.length) * 100) : 0;
  return { required, matched, missing, readiness };
}

/**
 * Builds a deterministic 30-day plan: ~4 weeks, missing skills first, then a
 * portfolio project, then interview/application prep.
 */
export function buildRoadmap(career, missing = []) {
  const skills = missing.length ? missing : career?.requiredSkills?.slice(0, 3) || ['core fundamentals'];
  const tasks = [];
  const add = (title, detail) => tasks.push({ id: `d${tasks.length + 1}`, day: tasks.length + 1, title, detail });

  // Days 1-14: learn missing skills (2-3 days each, spread across the list)
  const learnDays = 14;
  for (let i = 0; i < learnDays; i += 1) {
    const skill = skills[Math.floor((i / learnDays) * skills.length)];
    const phase = i % 3;
    if (phase === 0) add(`Learn ${skill}: fundamentals`, `Follow one structured tutorial or official docs for ${skill} and take notes.`);
    else if (phase === 1) add(`Practice ${skill}`, `Solve 3-5 small exercises in ${skill}. Commit them to a practice repo.`);
    else add(`Mini build with ${skill}`, `Build a tiny working demo using ${skill} and push it to GitHub.`);
  }
  // Days 15-24: portfolio project
  const title = career?.title || 'your target role';
  const projectSteps = [
    ['Plan the capstone project', `Pick a project that proves ${title} skills. Write a one-page scope.`],
    ['Set up the repository', 'Create the repo with README, license, and a clean folder structure.'],
    ['Build the core feature', 'Implement the main user flow end to end, even if rough.'],
    ['Add a second feature', 'Extend the project with one more meaningful capability.'],
    ['Connect data or an API', 'Integrate a real data source, database, or external API.'],
    ['Add tests', 'Write unit or integration tests for the critical logic.'],
    ['Handle errors and edge cases', 'Validate inputs and show helpful error messages.'],
    ['Polish the UI or CLI', 'Improve usability, accessibility, and responsiveness.'],
    ['Deploy the project', 'Deploy to a free host and verify the public link works.'],
    ['Write the README', 'Explain the problem, stack, setup steps, and add screenshots.'],
  ];
  projectSteps.forEach(([t, d]) => add(t, d));
  // Days 25-30: apply
  [
    ['Update resume', 'Add the new skills and the deployed project with quantified outcomes.'],
    ['Polish LinkedIn and GitHub', 'Pin your best repos and write a clear headline and summary.'],
    ['Practice interview questions', `Rehearse 10 common ${title} interview questions out loud.`],
    ['Solve 3 timed problems', 'Do three timed coding problems and review mistakes.'],
    ['Apply to 5 opportunities', 'Apply to internships, hackathons, or open-source programs.'],
    ['Review and plan the next 30 days', 'Reflect on progress and pick the next skills to deepen.'],
  ].forEach(([t, d]) => add(t, d));

  return tasks.slice(0, 30).map((t, i) => ({ ...t, id: `d${i + 1}`, day: i + 1, week: Math.floor(i / 7) + 1 }));
}

/** Suggests three gap-targeted projects with difficulty, stack, and milestones. */
export function buildProjectIdeas(career, missing = []) {
  const title = career?.title || 'Software Engineer';
  const focus = missing.length ? missing : career?.requiredSkills?.slice(0, 3) || ['Git'];
  const stack = (n) => focus.slice(0, n).join(', ') || 'your target stack';
  return [
    {
      id: 'p1',
      name: `${title} Starter Dashboard`,
      difficulty: 'Beginner',
      stack: stack(2),
      summary: `A small dashboard that practices ${stack(2)} with real, visible output.`,
      milestones: ['Define the data and screens', 'Build the main view', 'Add filtering or search', 'Deploy and write the README'],
    },
    {
      id: 'p2',
      name: `${title} API and Data Service`,
      difficulty: 'Intermediate',
      stack: [...new Set([...focus.slice(0, 3), 'REST APIs', 'Docker'])].join(', '),
      summary: 'A documented REST service with validation, error handling, tests, and a container image.',
      milestones: ['Design endpoints', 'Implement and validate', 'Add automated tests', 'Containerize and deploy'],
    },
    {
      id: 'p3',
      name: `AI-Assisted ${title} Tool`,
      difficulty: 'Advanced',
      stack: `${stack(2)}, LLM API, Cloud deployment`,
      summary: 'A product-style tool that uses an LLM through a backend proxy, with a safe fallback when the AI is unavailable.',
      milestones: ['Define the user problem', 'Build backend proxy with fallback', 'Craft and test prompts', 'Ship with monitoring and docs'],
    },
  ];
}

/** Verifiable real portals only. These are not job listings. */
export const OPPORTUNITY_PORTALS = [
  { id: 'gsoc', name: 'Google Summer of Code', type: 'Open source', url: 'https://summerofcode.withgoogle.com/', note: 'Mentored open-source program. Selection is competitive and not guaranteed.', tags: ['open source', 'backend', 'ai', 'web'] },
  { id: 'mlh', name: 'Major League Hacking', type: 'Hackathon', url: 'https://mlh.io/seasons/2026/events', note: 'Student hackathons, online and in person.', tags: ['hackathon', 'web', 'ai', 'cloud', 'mobile'] },
  { id: 'devpost', name: 'Devpost', type: 'Hackathon', url: 'https://devpost.com/hackathons', note: 'Browse current online hackathons and showcase projects.', tags: ['hackathon', 'ai', 'web', 'cloud'] },
  { id: 'unstop', name: 'Unstop', type: 'Competitions and internships', url: 'https://unstop.com/', note: 'Competitions, hackathons, and internships popular with Indian students.', tags: ['hackathon', 'internship', 'web', 'backend'] },
  { id: 'internshala', name: 'Internshala', type: 'Internships', url: 'https://internshala.com/internships/', note: 'Internship listings searchable by field and location.', tags: ['internship', 'web', 'backend', 'data'] },
  { id: 'gfi', name: 'GitHub Good First Issues', type: 'Open source', url: 'https://github.com/topics/good-first-issue', note: 'Beginner-friendly issues to make your first contributions.', tags: ['open source', 'backend', 'web', 'ai', 'data'] },
  { id: 'outreachy', name: 'Outreachy', type: 'Open source internships', url: 'https://www.outreachy.org/', note: 'Paid remote internships for people underrepresented in tech. Check eligibility.', tags: ['open source', 'internship'] },
  { id: 'kaggle', name: 'Kaggle Competitions', type: 'Data and ML', url: 'https://www.kaggle.com/competitions', note: 'Data science and machine learning competitions and datasets.', tags: ['ai', 'data', 'ml'] },
  { id: 'leetcode', name: 'LeetCode Contests', type: 'Coding practice', url: 'https://leetcode.com/contest/', note: 'Weekly contests to build interview readiness.', tags: ['internship', 'backend', 'dsa'] },
];

/** Ranks portals by overlap with the target career, interests, and goal text. */
export function matchOpportunities(career, interests = [], goal = '') {
  const text = [career?.title, ...(career?.requiredSkills || []), ...interests, goal].join(' ').toLowerCase();
  return OPPORTUNITY_PORTALS.map((p) => {
    const score = p.tags.filter((t) => text.includes(t) || (t === 'ai' && /\b(ai|ml|machine)\b/.test(text))).length
      + (/(gsoc|summer of code)/.test(text) && p.id === 'gsoc' ? 2 : 0);
    return { ...p, score };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
