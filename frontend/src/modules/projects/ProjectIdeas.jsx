import { Check, Plus } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { NeedCareer } from '../../components/common/NeedCareer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { buildProjectIdeas, computeSkillGap } from '../../utils/careerPlan';

const TONES = { Beginner: 'success', Intermediate: 'warning', Advanced: 'danger' };

export function ProjectIdeas({ career, skills, portfolio, onAddProject, onGoDiscovery }) {
  if (!career) return <NeedCareer onGoDiscovery={onGoDiscovery} />;
  const ideas = buildProjectIdeas(career, computeSkillGap(skills, career).missing);

  return (
    <div className="discovery-stack">
      <Card title={`Project ideas for ${career.title}`} description="Each idea targets your skill gaps. Add one to your portfolio to track it." />
      <div className="career-grid">
        {ideas.map((p) => {
          const added = portfolio.some((x) => x.id === p.id);
          return (
            <article key={p.id} className="card career-card">
              <div className="career-card-body">
                <div className="career-card-top"><StatusBadge tone={TONES[p.difficulty]}>{p.difficulty}</StatusBadge></div>
                <h3 className="career-card-title">{p.name}</h3>
                <p className="career-card-description">{p.summary}</p>
                <div className="career-section">
                  <h4 className="career-section-label">Stack</h4>
                  <p className="career-match-reason">{p.stack}</p>
                </div>
                <div className="career-section">
                  <h4 className="career-section-label">Milestones</h4>
                  <ol className="steps-list">{p.milestones.map((m) => <li key={m}>{m}</li>)}</ol>
                </div>
              </div>
              <div className="career-card-footer">
                <button type="button" className={`btn ${added ? '' : 'btn-primary'}`} disabled={added} onClick={() => onAddProject(p)}>
                  {added ? <Check size={14} /> : <Plus size={14} />}
                  <span>{added ? 'In portfolio' : 'Add to portfolio'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
