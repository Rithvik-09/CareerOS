import { Sparkles, X } from 'lucide-react';
import { NAV_MODULES } from '../../data/navigation';

export function Sidebar({ activeModule, onSelectModule, isOpen, onClose }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <p className="brand-title">CareerOS</p>
              <p className="brand-subtitle">PromptWars 2026</p>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {NAV_MODULES.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectModule(item.id);
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Icon size={17} aria-hidden="true" />
                  <span className="nav-item-label">{item.label}</span>
                </span>
                <span className="nav-pill">{item.ready ? 'Active' : 'Soon'}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div>From Career Confusion to Career Clarity</div>
        </div>
      </aside>
    </>
  );
}
