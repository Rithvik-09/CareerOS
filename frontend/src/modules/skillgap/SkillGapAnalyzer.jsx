import { CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { NeedCareer } from '../../components/common/NeedCareer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { computeSkillGap } from '../../utils/careerPlan';

export function SkillGapAnalyzer({ career, skills, onGoDiscovery, onGoRoadmap }) {
  if (!career) return <NeedCareer onGoDiscovery={onGoDiscovery} />;
  const { required, matched, missing, readiness } = computeSkillGap(skills, career);

  return (
    <div className="discovery-stack">
      <Card
        title={`Skill gap for ${career.title}`}
        description="Compares the skills you listed with the skills this role requires."
        action={<StatusBadge tone={readiness >= 60 ? 'success' : 'warning'}>{readiness}% ready</StatusBadge>}
      >
        <div className="progress-track" role="progressbar" aria-valuenow={readiness} aria-valuemin={0} aria-valuemax={100} aria-label="Readiness">
          <div className="progress-fill" style={{ width: `${readiness}%` }} />
        </div>
        <p className="metric-caption" style={{ marginTop: 10 }}>
          {matched.length} of {required.length} required skills matched. Readiness is a simple skill-overlap estimate, not a hiring prediction.
        </p>
      </Card>

      <div className="module-grid">
        <Card title="Skills you have">
          <div className="tag-list">
            {matched.length === 0 && <span className="metric-caption">No matches yet.</span>}
            {matched.map((s) => (
              <span key={s} className="skill-pill skill-pill-matched"><CheckCircle2 size={12} aria-hidden="true" /> {s}</span>
            ))}
          </div>
        </Card>
        <Card title="Skills to build">
          <div className="tag-list">
            {missing.length === 0 && <span className="metric-caption">No gaps found. Nice work.</span>}
            {missing.map((s) => (
              <span key={s} className="skill-pill skill-pill-missing"><XCircle size={12} aria-hidden="true" /> {s}</span>
            ))}
          </div>
        </Card>
      </div>

      <button type="button" className="btn btn-primary" onClick={onGoRoadmap}>Build my 30-day roadmap</button>
    </div>
  );
}
