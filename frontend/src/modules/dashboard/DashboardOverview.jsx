import { AlertTriangle, ArrowRight, CheckCircle2, Info, Server } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { NAV_MODULES } from '../../data/navigation';

export function DashboardOverview({ healthState, careerState, onSelectModule, onRefreshHealth }) {
  const { loading, data, error } = healthState;
  const upcomingModules = NAV_MODULES.filter((item) => item.id !== 'dashboard');
  const selectedCareer = careerState?.selectedCareer;

  return (
    <>
      <section className="hero-banner">
        <div>
          <p className="hero-eyebrow">Phase 1 Foundation Complete</p>
          <h2 className="hero-title">Welcome to CareerOS</h2>
          <p className="hero-copy">
            From Career Confusion to Career Clarity. The React + Vite dashboard and Java 21
            Spring Boot backend are connected and ready for incremental module rollout.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onRefreshHealth} disabled={loading}>
          <span>{loading ? 'Checking Backend...' : 'Ping /api/health'}</span>
          <ArrowRight size={15} />
        </button>
      </section>

      {error && (
        <div className="alert-box alert-warning" role="status">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Spring Boot backend is not reachable on /api/health.</strong> Start the backend
            with <code>.\mvnw.cmd spring-boot:run</code> inside <code>backend/</code>, then click{' '}
            <strong>Check Health</strong>. ({error})
          </div>
        </div>
      )}

      {data && !data.aiConfigured && (
        <div className="alert-box alert-info" role="status">
          <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Demo-ready mode active:</strong> <code>GEMINI_API_KEY</code> is not set on the
            backend. The app runs cleanly without AI keys; AI features will be integrated in upcoming
            phases with graceful fallback when unconfigured.
          </div>
        </div>
      )}

      <div className="grid-3">
        <Card title="Backend Service" description="Spring Boot 3.x + Java 21">
          <div className="metric-value">{data ? data.status : error ? 'OFFLINE' : '...'}</div>
          <p className="metric-caption">
            {data ? `Mode: ${data.mode}` : 'Waiting for http://localhost:8080/api/health'}
          </p>
        </Card>

        <Card title="AI Integration Status" description="Backend-only Gemini proxy">
          <div className="metric-value">
            {data ? (data.aiConfigured ? 'Configured' : 'Unset') : 'Unknown'}
          </div>
          <p className="metric-caption">
            API keys remain strictly in backend environment variables.
          </p>
        </Card>

        <Card title="Target Career" description="Saved in localStorage">
          <div className="metric-value" style={{ fontSize: selectedCareer ? 20 : 26 }}>
            {selectedCareer ? selectedCareer.title : 'Not Set'}
          </div>
          <p className="metric-caption">
            {selectedCareer
              ? `${selectedCareer.matchScore}% heuristic fit · Ready for Skill Gap analysis`
              : 'Complete Career Discovery to choose a target career.'}
          </p>
        </Card>
      </div>

      <Card
        title="Backend Health Telemetry"
        description="Live JSON payload from GET /api/health"
        action={<StatusBadge tone={data ? 'success' : 'neutral'} icon={Server}>REST API</StatusBadge>}
      >
        {data ? (
          <dl className="kv-list">
            <div className="kv-row">
              <dt className="kv-label">Application</dt>
              <dd className="kv-value">{data.application}</dd>
            </div>
            <div className="kv-row">
              <dt className="kv-label">Version</dt>
              <dd className="kv-value">{data.version}</dd>
            </div>
            <div className="kv-row">
              <dt className="kv-label">AI Configured</dt>
              <dd className="kv-value">{String(data.aiConfigured)}</dd>
            </div>
            <div className="kv-row">
              <dt className="kv-label">Timestamp</dt>
              <dd className="kv-value">{data.timestamp}</dd>
            </div>
          </dl>
        ) : (
          <p className="metric-caption">
            No response received yet. Start the Spring Boot server to inspect live health telemetry.
          </p>
        )}
      </Card>

      <Card
        title="CareerOS Module Roadmap"
        description="Core modules scheduled in the approved MVP build sequence"
      >
        <div className="module-grid">
          {upcomingModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <article key={mod.id} className="card module-card">
                <div>
                  <div className="module-card-top">
                    <div className="module-icon-box">
                      <Icon size={18} />
                    </div>
                    <StatusBadge tone={mod.ready ? 'success' : 'neutral'}>{mod.phase}</StatusBadge>
                  </div>
                  <h3 className="card-title" style={{ marginTop: 12 }}>
                    {mod.label}
                  </h3>
                  <p className="card-description">{mod.description}</p>
                </div>
                <button
                  type="button"
                  className={`btn ${mod.ready ? 'btn-primary' : ''}`}
                  onClick={() => onSelectModule(mod.id)}
                >
                  <span>{mod.ready ? 'Open Module' : 'Preview Module Slot'}</span>
                  <ArrowRight size={14} />
                </button>
              </article>
            );
          })}
        </div>
      </Card>

      <div className="alert-box" style={{ background: '#ffffff' }}>
        <CheckCircle2 size={18} style={{ color: '#047857', flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>Phase 1 Scope Guard:</strong> Only the responsive shell, Vite proxy, localStorage
          bootstrap, and <code>/api/health</code> endpoint are active in this step. AI modules will
          be built sequentially in Phases 2–7.
        </div>
      </div>
    </>
  );
}
