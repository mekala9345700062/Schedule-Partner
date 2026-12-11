import { useEffect, useState } from 'react';
import Modal from './Modal';
import { useApp } from '../store/AppStore';

function defaultDeadline() {
  const date = new Date();
  date.setHours(date.getHours() + 2, 0, 0, 0);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:00`;
}

export default function PendingModal({ open, onClose }) {
  const { addPending } = useApp();
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setDeadline(defaultDeadline());
    setError('');
  }, [open]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const clean = title.trim();
    if (!clean) {
      setError('Give the pending task a name.');
      return;
    }
    if (!deadline) {
      setError('A deadline is required so reminders can fire.');
      return;
    }
    addPending({ title: clean, deadline });
    onClose();
  };

  return (
    <Modal open={open} title="Add Pending Task" onClose={onClose} labelledBy="pending-modal-title">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="pending-title">Pending Task Name</label>
          <input
            id="pending-title"
            type="text"
            placeholder="e.g., Submit Monthly Expense Report"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="pending-deadline">Deadline Date &amp; Time</label>
          <input
            id="pending-deadline"
            type="datetime-local"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
            required
          />
        </div>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Add Pending Task
          </button>
        </div>
      </form>
    </Modal>
  );
}
