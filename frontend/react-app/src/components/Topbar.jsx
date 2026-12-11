import { useApp } from '../store/AppStore';
import Logo from './Logo';

export default function Topbar({ view, onNavigate, onOpenPrefs, onLogout }) {
  const { state, testFiveMinuteAlert, testDeadlinePrompt } = useApp();

  const notificationsRequested = state.permissions.notifications;
  const browserBlocked =
    notificationsRequested && 'Notification' in window && Notification.permission === 'denied';
  const alertLabel = !notificationsRequested
    ? '🔕 Alerts Off'
    : browserBlocked
      ? '🔕 Alerts Blocked'
      : '🔔 Alerts On';

  return (
    <header className="topbar">
      <div className="topbar-left">
        {view !== 'dashboard' && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onNavigate('dashboard')}
          >
            ← Dashboard
          </button>
        )}
        <button type="button" className="brand-inline brand-button" onClick={() => onNavigate('dashboard')}>
          <Logo variant="small" />
          <span className="brand-title">Schedule Partner</span>
        </button>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="status-pill status-pill-button"
          onClick={onOpenPrefs}
          title="Notification & calendar preferences"
        >
          {alertLabel}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          title="Preview the deadline message with Complete / Incomplete buttons"
          onClick={testDeadlinePrompt}
        >
          Test Deadline Prompt
        </button>
        <span className="user-badge">👤 {state.user}</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
