import { Compass } from 'lucide-react';
import { Card } from './Card';

/** Shown by modules that need a selected target career from Career Discovery. */
export function NeedCareer({ onGoDiscovery }) {
  return (
    <Card title="Choose a target career first" description="This module personalizes its output to one career path.">
      <p className="metric-caption" style={{ marginBottom: 14 }}>
        Run Career Discovery, then click <strong>Set as Target Career</strong> on one of the three recommended careers.
      </p>
      <button type="button" className="btn btn-primary" onClick={onGoDiscovery}>
        <Compass size={14} />
        <span>Go to Career Discovery</span>
      </button>
    </Card>
  );
}
