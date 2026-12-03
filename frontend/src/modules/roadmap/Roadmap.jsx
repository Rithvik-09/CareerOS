import { useMemo } from 'react';
import { Card } from '../../components/common/Card';
import { NeedCareer } from '../../components/common/NeedCareer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { buildRoadmap, computeSkillGap } from '../../utils/careerPlan';

export function Roadmap({ career, skills, progress, onToggleTask, onGoDiscovery }) {
  const tasks = useMemo(() => {
    if (!career) return [];
    return buildRoadmap(career, computeSkillGap(skills, career).missing);
  }, [career, skills]);

  if (!career) return <NeedCareer onGoDiscovery={onGoDiscovery} />;

  const done = tasks.filter((t) => progress[t.id]).length;
  const pct = Math.round((done / tasks.length) * 100);
  const weeks = [1, 2, 3, 4, 5].map((w) => ({ week: w, items: tasks.filter((t) => t.week === w) })).filter((w) => w.items.length);

  return (
    <div className="discovery-stack">
      <Card
        title={`30-day roadmap: ${career.title}`}
        description="Tick tasks as you finish them. Progress is saved in this browser."
        action={<StatusBadge tone="accent">{done}/{tasks.length} done</StatusBadge>}
      >
        <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roadmap progress">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </Card>
      {weeks.map(({ week, items }) => (
        <Card key={week} title={`Week ${week}`}>
          <ul className="task-list">
            {items.map((t) => (
              <li key={t.id} className="task-item">
                <label>
                  <input type="checkbox" checked={Boolean(progress[t.id])} onChange={() => onToggleTask(t.id)} />
                  <span className={progress[t.id] ? 'task-done' : ''}>
                    <strong>Day {t.day}: {t.title}</strong>
                    <span className="metric-caption"> {t.detail}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
