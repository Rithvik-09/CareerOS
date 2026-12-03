import { ArrowLeft, Layers } from 'lucide-react';
import { Card } from '../components/common/Card';
import { StatusBadge } from '../components/common/StatusBadge';

export function PlaceholderModule({ module, onBackToDashboard }) {
  const Icon = module.icon;

  return (
    <Card
      title={module.label}
      description={module.description}
      action={<StatusBadge tone="accent" icon={Layers}>{module.phase}</StatusBadge>}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
        <div className="module-icon-box">
          <Icon size={20} />
        </div>
        <p className="metric-caption" style={{ fontSize: 14 }}>
          This module slot is wired into the responsive navigation shell and ready for
          implementation in <strong>{module.phase}</strong>. No placeholder AI responses are
          simulated here.
        </p>
      </div>
      <button type="button" className="btn" onClick={onBackToDashboard}>
        <ArrowLeft size={14} />
        <span>Back to Dashboard</span>
      </button>
    </Card>
  );
}
