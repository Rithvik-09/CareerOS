import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { TagInput } from '../../components/common/TagInput';
import {
  CAREER_DIRECTIONS,
  EDUCATION_LEVELS,
  SAMPLE_STUDENT_PROFILE,
  SUGGESTED_INTERESTS,
  SUGGESTED_SKILLS,
} from '../../data/discoveryOptions';
import { discoverCareers } from '../../services/apiClient';
import { formatGoalDisplay } from '../../utils/skillMatcher';
import { CareerRecommendationCard } from './CareerRecommendationCard';

function buildInitialForm(profile) {
  return {
    educationLevel: profile?.educationLevel || '',
    degreeAndBranch: profile?.degreeAndBranch || '',
    currentSkills: Array.isArray(profile?.skills) ? profile.skills : [],
    interests: Array.isArray(profile?.interests) ? profile.interests : [],
    preferredDirection: profile?.preferredDirection || '',
    internshipGoal: profile?.internshipGoal || profile?.goals || '',
  };
}

function validateForm(form) {
  const errors = {};
  if (!form.educationLevel.trim()) {
    errors.educationLevel = 'Please select your current education level.';
  }
  if (form.degreeAndBranch.trim().length < 2) {
    errors.degreeAndBranch = 'Enter your degree and branch (e.g., B.Tech Computer Science).';
  }
  if (!form.currentSkills.length) {
    errors.currentSkills = 'Add at least one current technical skill.';
  }
  if (!form.interests.length) {
    errors.interests = 'Select or add at least one area of interest.';
  }
  if (!form.preferredDirection.trim()) {
    errors.preferredDirection = 'Choose a preferred career direction or select Undecided.';
  }
  if (form.internshipGoal.trim().length < 8) {
    errors.internshipGoal = 'Describe your internship goal in at least a short sentence.';
  }
  return errors;
}

export function CareerDiscovery({
  profile,
  discoveryResults,
  selectedCareer,
  onSaveDiscovery,
  onSelectTargetCareer,
}) {
  const [form, setForm] = useState(() => buildInitialForm(profile));
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleLoadSample = () => {
    setForm({ ...SAMPLE_STUDENT_PROFILE });
    setFieldErrors({});
    setApiError(null);
  };

  const handleReset = () => {
    setForm({
      educationLevel: '',
      degreeAndBranch: '',
      currentSkills: [],
      interests: [],
      preferredDirection: '',
      internshipGoal: '',
    });
    setFieldErrors({});
    setApiError(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError(null);

    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    const payload = {
      educationLevel: form.educationLevel.trim(),
      degreeAndBranch: form.degreeAndBranch.trim(),
      currentSkills: form.currentSkills,
      interests: form.interests,
      preferredDirection: form.preferredDirection.trim(),
      internshipGoal: form.internshipGoal.trim(),
    };

    setLoading(true);
    try {
      const response = await discoverCareers(payload);
      onSaveDiscovery(payload, response);
    } catch (err) {
      if (err.payload?.details && typeof err.payload.details === 'object') {
        setFieldErrors(err.payload.details);
      }
      setApiError(
        err.message ||
          'Unable to analyze your career profile right now. Confirm the Spring Boot backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const recommendations = discoveryResults?.recommendations || [];
  const scoreDisclaimer =
    discoveryResults?.scoreDisclaimer ||
    'Match scores are heuristic estimates based on skill, interest, direction, and goal overlap—not scientifically validated probabilities or hiring guarantees.';

  const isCareerSelected = (rec) => {
    if (!selectedCareer) return false;
    if (selectedCareer.id && rec.id) {
      return selectedCareer.id === rec.id;
    }
    return selectedCareer.title === rec.title;
  };

  return (
    <div className="discovery-stack">
      {selectedCareer && (
        <div className="target-career-banner" role="status">
          <div className="target-career-banner-left">
            <div className="module-icon-box" style={{ background: '#ecfdf5', color: '#047857' }}>
              <Target size={18} />
            </div>
            <div>
              <div className="target-career-eyebrow">Active Target Career</div>
              <div className="target-career-name">{selectedCareer.title}</div>
              {(profile?.internshipGoal || form.internshipGoal).trim() && (
                <div className="target-career-goal">
                  Goal: {formatGoalDisplay(profile?.internshipGoal || form.internshipGoal)}
                </div>
              )}
            </div>
          </div>
          <StatusBadge tone="success" icon={CheckCircle2}>
            Saved to localStorage
          </StatusBadge>
        </div>
      )}

      <Card
        title="Student Career Assessment"
        description="Tell CareerOS about your academic background, skills, and internship goals to uncover three matching career paths."
        action={
          <div className="btn-row">
            <button type="button" className="btn" onClick={handleLoadSample} disabled={loading}>
              <Sparkles size={14} />
              <span>Load Sample Profile</span>
            </button>
            <button type="button" className="btn" onClick={handleReset} disabled={loading}>
              <RotateCcw size={14} />
              <span>Clear</span>
            </button>
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="assessment-form" noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="educationLevel">
                Education Level
              </label>
              <select
                id="educationLevel"
                className={`form-input ${fieldErrors.educationLevel ? 'input-error' : ''}`}
                value={form.educationLevel}
                onChange={(e) => updateField('educationLevel', e.target.value)}
              >
                <option value="">Select education level...</option>
                {EDUCATION_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              {fieldErrors.educationLevel && (
                <p className="field-error" role="alert">
                  {fieldErrors.educationLevel}
                </p>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="degreeAndBranch">
                Degree and Branch
              </label>
              <input
                id="degreeAndBranch"
                type="text"
                className={`form-input ${fieldErrors.degreeAndBranch ? 'input-error' : ''}`}
                value={form.degreeAndBranch}
                onChange={(e) => updateField('degreeAndBranch', e.target.value)}
                placeholder="e.g., B.Tech Computer Science, B.Sc IT"
              />
              {fieldErrors.degreeAndBranch && (
                <p className="field-error" role="alert">
                  {fieldErrors.degreeAndBranch}
                </p>
              )}
            </div>
          </div>

          <TagInput
            id="currentSkills"
            label="Current Technical Skills"
            values={form.currentSkills}
            onChange={(next) => updateField('currentSkills', next)}
            suggestions={SUGGESTED_SKILLS}
            placeholder="Type a skill (e.g., Python, React, SQL) and press Enter"
            helperText="Include languages, frameworks, tools, or coursework skills you already know."
            error={fieldErrors.currentSkills}
          />

          <TagInput
            id="interests"
            label="Areas of Interest"
            values={form.interests}
            onChange={(next) => updateField('interests', next)}
            suggestions={SUGGESTED_INTERESTS}
            placeholder="Type an interest (e.g., Web Development, AI) and press Enter"
            helperText="Pick domains you are excited to explore or build projects in."
            error={fieldErrors.interests}
          />

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="preferredDirection">
                Preferred Career Direction
              </label>
              <select
                id="preferredDirection"
                className={`form-input ${fieldErrors.preferredDirection ? 'input-error' : ''}`}
                value={form.preferredDirection}
                onChange={(e) => updateField('preferredDirection', e.target.value)}
              >
                <option value="">Select career direction...</option>
                {CAREER_DIRECTIONS.map((dir) => (
                  <option key={dir} value={dir}>
                    {dir}
                  </option>
                ))}
              </select>
              {fieldErrors.preferredDirection && (
                <p className="field-error" role="alert">
                  {fieldErrors.preferredDirection}
                </p>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="internshipGoal">
                Internship Goal
              </label>
              <textarea
                id="internshipGoal"
                rows={3}
                className={`form-input form-textarea ${fieldErrors.internshipGoal ? 'input-error' : ''}`}
                value={form.internshipGoal}
                onChange={(e) => updateField('internshipGoal', e.target.value)}
                placeholder="e.g., Secure a Summer 2027 backend internship and build production API projects"
              />
              {fieldErrors.internshipGoal && (
                <p className="field-error" role="alert">
                  {fieldErrors.internshipGoal}
                </p>
              )}
            </div>
          </div>

          {apiError && (
            <div className="alert-box alert-danger" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Discovery request failed:</strong> {apiError}
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Analyzing My Career...</span>
                </>
              ) : (
                <>
                  <Compass size={16} />
                  <span>Analyze My Career</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Card>

      {loading && (
        <Card title="Matching Career Paths" description="Evaluating your skills, interests, and internship goals...">
          <div className="loading-state">
            <Loader2 size={24} className="spin" />
            <p className="metric-caption">
              Requesting career recommendations from <code>POST /api/ai/discover</code>...
            </p>
          </div>
        </Card>
      )}

      {!loading && recommendations.length === 0 && (
        <Card title="Recommended Career Paths" description="Your personalized matches will appear here">
          <div className="empty-state">
            <div className="module-icon-box" style={{ width: 46, height: 46 }}>
              <Compass size={22} />
            </div>
            <div>
              <h3 className="card-title">No career analysis run yet</h3>
              <p className="card-description" style={{ maxWidth: 520 }}>
                Complete the assessment above (or click <strong>Load Sample Profile</strong>) and
                press <strong>Analyze My Career</strong> to receive three tailored career paths and
                choose your Target Career.
              </p>
            </div>
          </div>
        </Card>
      )}

      {!loading && recommendations.length > 0 && (
        <section className="discovery-results-section" aria-label="Recommended career paths">
          <div className="results-header">
            <div>
              <h2 className="card-title" style={{ fontSize: 18 }}>
                Top 3 Recommended Career Paths
              </h2>
              <p className="card-description">
                Review each match and select one as your Target Career to guide upcoming skill-gap
                and roadmap modules.
              </p>
            </div>
            <StatusBadge tone={discoveryResults.aiGenerated ? 'accent' : 'warning'}>
              {discoveryResults.aiGenerated ? 'Gemini AI' : 'Curated Demo Mode (Non-AI)'}
            </StatusBadge>
          </div>

          {discoveryResults.notice && (
            <div
              className={`alert-box ${discoveryResults.aiGenerated ? 'alert-info' : 'alert-warning'}`}
              role="status"
            >
              <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <div>{discoveryResults.notice}</div>
                <div className="heuristic-note">{scoreDisclaimer}</div>
              </div>
            </div>
          )}

          <div className="career-grid">
            {recommendations.map((rec, idx) => (
              <CareerRecommendationCard
                key={rec.id || rec.title}
                recommendation={rec}
                rank={idx + 1}
                studentSkills={form.currentSkills}
                isSelected={isCareerSelected(rec)}
                onSelectTarget={onSelectTargetCareer}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
