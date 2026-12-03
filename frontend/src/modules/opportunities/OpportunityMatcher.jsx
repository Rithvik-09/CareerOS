import { ExternalLink } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { matchOpportunities } from '../../utils/careerPlan';

export function OpportunityMatcher({ career, interests, goal }) {
  const items = matchOpportunities(career, interests, goal);
  return (
    <div className="discovery-stack">
      <Card
        title="Opportunity matcher"
        description={career ? `Programs and portals ranked for ${career.title}.` : 'Select a target career for better ranking. Showing all portals.'}
      >
        <p className="metric-caption">These are real portals to browse, not specific job listings. Always check eligibility and deadlines on the official site.</p>
      </Card>
      <div className="career-grid">
        {items.map((o) => (
          <article key={o.id} className="card career-card">
            <div className="career-card-body">
              <div className="career-card-top">
                <StatusBadge tone="accent">{o.type}</StatusBadge>
                {o.score > 0 && <StatusBadge tone="success">Relevant</StatusBadge>}
              </div>
              <h3 className="career-card-title">{o.name}</h3>
              <p className="career-card-description">{o.note}</p>
            </div>
            <div className="career-card-footer">
              <a className="btn btn-primary" href={o.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} /><span>Open portal</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
