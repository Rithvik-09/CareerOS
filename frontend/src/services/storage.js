const STORAGE_KEY = 'careeros_state_v1';
const DISCOVERY_SCHEMA_VERSION = 3;

const DEFAULT_STATE = {
  profile: {
    name: '',
    university: '',
    graduationYear: '',
    educationLevel: '',
    degreeAndBranch: '',
    preferredDirection: '',
    internshipGoal: '',
    interests: [],
    skills: [],
    goals: '',
    githubUrl: '',
    linkedinUrl: '',
  },
  discoverySchemaVersion: DISCOVERY_SCHEMA_VERSION,
  discoveryResults: null,
  selectedCareer: null,
  roadmapProgress: {},
  portfolioProjects: [],
  lastVisitedModule: 'dashboard',
};

/**
 * Loads persisted CareerOS state from browser localStorage safely.
 */
export function loadCareerState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    const isCurrentDiscoverySchema = parsed?.discoverySchemaVersion === DISCOVERY_SCHEMA_VERSION;
    const validSelectedCareer =
      isCurrentDiscoverySchema &&
      parsed?.selectedCareer &&
      typeof parsed.selectedCareer === 'object' &&
      typeof parsed.selectedCareer.title === 'string' &&
      parsed.selectedCareer.title.trim()
        ? parsed.selectedCareer
        : null;

    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      discoverySchemaVersion: DISCOVERY_SCHEMA_VERSION,
      discoveryResults: isCurrentDiscoverySchema ? parsed.discoveryResults || null : null,
      selectedCareer: validSelectedCareer,
      profile: {
        ...DEFAULT_STATE.profile,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

/**
 * Persists CareerOS state to browser localStorage.
 */
export function saveCareerState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}
