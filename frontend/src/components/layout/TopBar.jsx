import { Activity, Cpu, Menu, RefreshCw, WifiOff } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export function TopBar({
  title,
  subtitle,
  onOpenMenu,
  healthState,
  onRefreshHealth,
}) {
  const { loading, data, error } = healthState;

  const renderBackendBadge = () => {
    if (loading) {
      return <StatusBadge tone="neutral" icon={Activity}>Checking API...</StatusBadge>;
    }
    if (error || !data) {
      return <StatusBadge tone="danger" icon={WifiOff}>Backend Offline</StatusBadge>;
    }
    return <StatusBadge tone="success" icon={Activity}>Backend Online</StatusBadge>;
  };

  const renderAiBadge = () => {
    if (!data) return null;
    if (data.aiConfigured) {
      return <StatusBadge tone="accent" icon={Cpu}>Gemini AI Ready</StatusBadge>;
    }
    return <StatusBadge tone="warning" icon={Cpu}>Demo Mode (No API Key)</StatusBadge>;
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        {renderBackendBadge()}
        {renderAiBadge()}
        <button
          type="button"
          className="btn"
          onClick={onRefreshHealth}
          disabled={loading}
          title="Re-check Spring Boot /api/health"
        >
          <RefreshCw size={14} />
          <span>Check Health</span>
        </button>
      </div>
    </header>
  );
}
