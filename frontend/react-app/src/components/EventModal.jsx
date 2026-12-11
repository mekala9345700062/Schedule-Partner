import { useEffect, useState } from 'react';
import Modal from './Modal';
import { TARGET_COLUMNS } from '../lib/content';
import { useApp } from '../store/AppStore';

const pad = (value) => String(value).padStart(2, '0');

function toInputValue(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function defaultForm() {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const deadline = new Date(start);
  deadline.setHours(deadline.getHours() + 1);

  return {
    title: '',
    start: toInputValue(start),
    deadline: toInputValue(deadline),
    target: 'Afternoon Target',
    status: 'incomplete',
    reminderMinutes: 5,
  };
}

export default function EventModal({ open, event, onClose }) {
  const { addEvent, updateEvent } = useApp();
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm(
      event
        ? {
            title: event.title,
            start: event.start,
            deadline: event.deadline,
            target: event.target,
            status: event.status,
            reminderMinutes: event.reminderMinutes ?? 5,
          }
        : defaultForm()
    );
  }, [open, event]);

  const setField = (field) => (inputEvent) => {
    const { value } = inputEvent.target;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError('Give the event a name.');
      return;
    }
    if (!form.start || !form.deadline) {
      setError('Both a start time and a deadline are required.');
      return;
    }
    if (new Date(form.deadline) < new Date(form.start)) {
      setError('The deadline cannot be earlier than the start time.');
      return;
    }

    const payload = {
      title,
      start: form.start,
      deadline: form.deadline,
      target: form.target,
      status: form.status,
      reminderMinutes: Math.max(1, Number(form.reminderMinutes) || 5),
    };

    if (event) {
      updateEvent({ ...payload, id: event.id });
    } else {
      addEvent(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      title={event ? 'Edit Event' : 'Add New Event'}
      onClose={onClose}
      labelledBy="event-modal-title"
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="event-title">Event / Task Name</label>
          <input
            id="event-title"
            type="text"
            placeholder="e.g., Client Project Review"
            value={form.title}
            onChange={setField('title')}
            maxLength={120}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="event-start">Start Date &amp; Time</label>
            <input
              id="event-start"
              type="datetime-local"
              value={form.start}
              onChange={setField('start')}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="event-deadline">Deadline Date &amp; Time</label>
            <input
              id="event-deadline"
              type="datetime-local"
              value={form.deadline}
              onChange={setField('deadline')}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="event-target">Target Column</label>
            <select id="event-target" value={form.target} onChange={setField('target')}>
              {TARGET_COLUMNS.map((column) => (
                <option key={column} value={column}>
                  {column}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="event-status">Status</label>
            <select id="event-status" value={form.status} onChange={setField('status')}>
              <option value="incomplete">Incomplete</option>
              <option value="complete">Completed</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="event-reminder">Manual Reminder Time (minutes before)</label>
          <input
            id="event-reminder"
            type="number"
            min="1"
            max="1440"
            value={form.reminderMinutes}
            onChange={setField('reminderMinutes')}
            placeholder="e.g. 5, 10, 15, 30"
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
            {event ? 'Save Changes' : 'Save Event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
