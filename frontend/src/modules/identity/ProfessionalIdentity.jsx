import { useState } from 'react';
import { Card } from '../../components/common/Card';

function isHttpUrl(v) {
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function ProfessionalIdentity({ profile, portfolio, onSaveProfile, onRemoveProject }) {
  const [form, setForm] = useState({
    name: profile.name || '',
    university: profile.university || '',
    graduationYear: profile.graduationYear || '',
    githubUrl: profile.githubUrl || '',
    linkedinUrl: profile.linkedinUrl || '',
  });
  const [saved, setSaved] = useState(false);
  const set = (k) => (e) => { setSaved(false); setForm((f) => ({ ...f, [k]: e.target.value })); };
  const errors = {
    githubUrl: isHttpUrl(form.githubUrl) ? '' : 'Enter a valid http(s) link',
    linkedinUrl: isHttpUrl(form.linkedinUrl) ? '' : 'Enter a valid http(s) link',
  };
  const invalid = Boolean(errors.githubUrl || errors.linkedinUrl);

  const submit = (e) => {
    e.preventDefault();
    if (invalid) return;
    onSaveProfile(form);
    setSaved(true);
  };

  return (
    <div className="discovery-stack">
      <Card title="Professional identity" description="Stored only in this browser.">
        <form className="assessment-form" onSubmit={submit} noValidate>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="pi-name">Full name</label>
              <input id="pi-name" className="form-input" maxLength={80} value={form.name} onChange={set('name')} />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="pi-uni">University</label>
              <input id="pi-uni" className="form-input" maxLength={120} value={form.university} onChange={set('university')} />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="pi-year">Graduation year</label>
              <input id="pi-year" className="form-input" maxLength={4} inputMode="numeric" value={form.graduationYear} onChange={set('graduationYear')} />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="pi-gh">GitHub URL</label>
              <input id="pi-gh" className={`form-input ${errors.githubUrl ? 'input-error' : ''}`} placeholder="https://github.com/username" value={form.githubUrl} onChange={set('githubUrl')} aria-invalid={Boolean(errors.githubUrl)} />
              {errors.githubUrl && <p className="field-error">{errors.githubUrl}</p>}
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="pi-li">LinkedIn URL</label>
              <input id="pi-li" className={`form-input ${errors.linkedinUrl ? 'input-error' : ''}`} placeholder="https://linkedin.com/in/username" value={form.linkedinUrl} onChange={set('linkedinUrl')} aria-invalid={Boolean(errors.linkedinUrl)} />
              {errors.linkedinUrl && <p className="field-error">{errors.linkedinUrl}</p>}
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={invalid}>Save profile</button>
            {saved && <span className="metric-caption" role="status">Saved.</span>}
          </div>
        </form>
      </Card>

      <Card title="Portfolio" description="Projects you added from Project Ideas.">
        {portfolio.length === 0 && <p className="metric-caption">No projects yet. Add one from Project Ideas.</p>}
        <ul className="task-list">
          {portfolio.map((p) => (
            <li key={p.id} className="task-item">
              <strong>{p.name}</strong> <span className="metric-caption">({p.difficulty}) {p.stack}</span>{' '}
              <button type="button" className="btn" onClick={() => onRemoveProject(p.id)}>Remove</button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
