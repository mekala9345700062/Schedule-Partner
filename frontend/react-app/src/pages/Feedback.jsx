import { useState } from 'react';
import { toDayKey } from '../lib/dates';

const FEEDBACK_STORAGE_KEY = 'schedule_partner_day_feedback_v1';

function loadNotes() {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return [];
}

export default function Feedback() {
  const [notes, setNotes] = useState(loadNotes);
  const [text, setText] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    const next = [
      {
        id: `fb-${Date.now()}`,
        date: toDayKey(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        note: trimmed,
      },
      ...notes,
    ];
    setNotes(next);
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
    setText('');
  };

  return (
    <section className="page-view active" aria-labelledby="feedback-title">
      <div className="page-header">
        <div>
          <h2 id="feedback-title">Day Feedback</h2>
          <p className="muted">Write and review your daily feedback notes.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <form className="auth-form" onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="day-feedback-input">Add Today&apos;s Feedback</label>
            <input
              id="day-feedback-input"
              type="text"
              placeholder="Write your feedback for today..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              Save Feedback
            </button>
          </div>
        </form>
      </div>

      <div className="card table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time (24h)</th>
                <th>Feedback</th>
              </tr>
            </thead>
            <tbody>
              {notes.length === 0 ? (
                <tr>
                  <td colSpan={3} className="empty-state">
                    No feedback saved yet. Add your feedback above.
                  </td>
                </tr>
              ) : (
                notes.map((item) => (
                  <tr key={item.id}>
                    <td data-label="Date">{item.date}</td>
                    <td data-label="Time (24h)">{item.time}</td>
                    <td data-label="Feedback">{item.note}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
