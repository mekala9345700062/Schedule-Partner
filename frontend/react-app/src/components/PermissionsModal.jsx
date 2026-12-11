import { useEffect, useState } from 'react';
import Modal from './Modal';
import { useApp } from '../store/AppStore';

export default function PermissionsModal({ open, mode = 'preferences', onSave, onClose }) {
  const { state } = useApp();
  const [notifications, setNotifications] = useState(state.permissions.notifications);
  const [calendar, setCalendar] = useState(state.permissions.calendar);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNotifications(state.permissions.notifications);
    setCalendar(state.permissions.calendar);
  }, [open, state.permissions.notifications, state.permissions.calendar]);

  const onboarding = mode === 'onboarding';

  const handleSave = async () => {
    setSaving(true);
    await onSave({ notifications, calendar });
    setSaving(false);
    onClose?.();
  };

  return (
    <Modal
      open={open}
      title={onboarding ? 'Allow App Permissions' : 'App Preferences'}
      onClose={onClose}
      labelledBy="permissions-title"
    >
      <p className="muted">
        Enable these permissions so Schedule Partner can send reminders and export events to your
        calendar.
      </p>

      <div className="permission-list">
        <div className="permission-item">
          <div>
            <strong>Phone &amp; Browser Notifications</strong>
            <p className="muted small">
              Alerts 5 minutes before start, at exact time, 5 minutes before deadline, and the nightly
              review.
            </p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={notifications}
              onChange={(event) => setNotifications(event.target.checked)}
              aria-label="Enable notifications"
            />
            <span className="slider" />
          </label>
        </div>

        <div className="permission-item">
          <div>
            <strong>Calendar Access</strong>
            <p className="muted small">
              Export scheduled events as .ics files for Google Calendar, Outlook and Apple Calendar.
            </p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={calendar}
              onChange={(event) => setCalendar(event.target.checked)}
              aria-label="Enable calendar export"
            />
            <span className="slider" />
          </label>
        </div>
      </div>

      {notifications && !('Notification' in window) && (
        <p className="field-note">This browser does not support system notifications. In-app reminders still work.</p>
      )}

      <button type="button" className="btn btn-primary btn-full" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving…' : onboarding ? 'Allow & Continue to Dashboard' : 'Save Preferences'}
      </button>
      {!onboarding && (
        <button type="button" className="btn btn-ghost btn-full" onClick={onClose} style={{ marginTop: 8 }}>
          Cancel
        </button>
      )}
    </Modal>
  );
}
