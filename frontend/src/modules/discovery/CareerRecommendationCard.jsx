import { Check, CheckCircle2, Sparkles, Target } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { studentHasSkill } from '../../utils/skillMatcher';

/**
 * Displays a single recommended career path with matched vs. missing skill indicators.
 */
export function CareerRecommendationCard({
  recommendation,
  rank,
  studentSkills = [],
  isSelected,
  onSelectTarget,
}) {
  const requiredSkills = recommendation.requiredSkills || [];
  const matchedCount = requiredSkills.filter((skill) =>
    studentHasSkill(studentSkills, skill)
  ).length;
  const missingCount = requiredSkills.length - matchedCount;

  return (
    <article className={`card career-card ${isSelected ? 'career-card-selected' : ''}`}>
      <div className="career-card-body">
        <div className="career-card-top">
          <StatusBadge
            tone={isSelected ? 'success' : 'accent'}
            icon={Sparkles}
          >
            <span title="Heuristic estimate based on profile overlap — not a scientifically validated probability.">
              #{rank} Match · {recommendation.matchScore}% est.
            </span>
          </StatusBadge>
          {isSelected && (
            <StatusBadge tone="success" icon={CheckCircle2}>
              Target Career
            </StatusBadge>
          )}
        </div>

        <h3 className="career-card-title">{recommendation.title}</h3>
        <p className="career-card-description">{recommendation.description}</p>

        <div className="career-section">
          <h4 className="career-section-label">Why It Matches You</h4>
          <p className="career-match-reason">{recommendation.matchReason}</p>
        </div>

        <div className="career-section">
          <div className="skill-section-header">
            <h4 className="career-section-label">Required Technical Skills</h4>
            <span className="skill-count-summary">
              {matchedCount} matched · {missingCount} missing
            </span>
          </div>
          <div className="tag-list">
            {requiredSkills.map((skill) => {
              const matched = studentHasSkill(studentSkills, skill);
              return (
                <span
                  key={skill}
                  className={`skill-pill ${matched ? 'skill-pill-matched' : 'skill-pill-missing'}`}
                  title={
                    matched
                      ? 'Selected in your current skills'
                      : 'Missing — not in your current skills'
                  }
                >
                  {matched ? (
                    <>
                      <Check size={12} strokeWidth={2.75} aria-hidden="true" />
                      <span>{skill}</span>
                    </>
                  ) : (
                    <>
                      <span>{skill}</span>
                      <span className="missing-tag-label">Missing</span>
                    </>
                  )}
                </span>
              );
            })}
          </div>
        </div>

        <div className="career-section">
          <h4 className="career-section-label">Suggested Next Steps</h4>
          <ol className="steps-list">
            {recommendation.suggestedNextSteps?.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="career-card-footer">
        <button
          type="button"
          className={`btn btn-full ${isSelected ? 'btn-selected' : 'btn-primary'}`}
          onClick={() => onSelectTarget(recommendation)}
          aria-pressed={Boolean(isSelected)}
        >
          {isSelected ? <CheckCircle2 size={15} /> : <Target size={15} />}
          <span>{isSelected ? 'Active Target Career' : 'Set as Target Career'}</span>
        </button>
      </div>
    </article>
  );
}
