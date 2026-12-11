import { useState } from 'react';
import Donut from '../components/Donut';
import { DAILY_QUOTES } from '../lib/content';
import { formatDateTime } from '../lib/dates';
import { useApp } from '../store/AppStore';

export default function Dashboard({ onNavigate }) {
  const { today, todayEvents, pending, stats } = useApp();
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * DAILY_QUOTES.length));

  const quote = DAILY_QUOTES[quoteIdx];
  const dateLabel = new Date(`${today}T00:00:00`).toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const reminders = todayEvents
    .filter((event) => event.status === 'incomplete')
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3);

  const modules = [
    {
      key: 'events',
      icon: '📅',
      tone: 'blue',
      title: 'Events',
      text: '',
    },
    {
      key: 'targets',
      icon: '🎯',
      tone: 'indigo',
      title: 'Targets',
      text: 'Day target columns & fixed deadlines',
    },
    {
      key: 'complete',
      icon: '✅',
      tone: 'green',
      title: 'Complete List',
      text: `All finished tasks (${stats.complete})`,
    },
    {
      key: 'incomplete',
      icon: '⏳',
      tone: 'red',
      title: 'Incomplete List',
      text: `Tasks needing attention (${stats.incomplete})`,
    },
    {
      key: 'pending',
      icon: '📌',
      tone: 'amber',
      title: 'Pending Work',
      text: `Pending tasks & deadline reminders (${pending.length})`,
    },
    {
      key: 'feedback',
      icon: '🌙',
      tone: 'purple',
      title: 'Day Feedback',
      text: 'Your daily feedback & personal notes',
    },
    {
      key: 'tracking',
      icon: '📊',
      tone: 'teal',
      title: 'Weekly Tracking',
      text: 'Weekly & daily performance analytics',
    },
    {
      key: 'settings',
      icon: '⚙️',
      tone: 'blue',
      title: 'Settings',
      text: 'Appearance, notification tone & privacy',
    },
  ];

  return (
    <section className="page-view active" aria-labelledby="dashboard-title">
      <h2 id="dashboard-title" className="sr-only">
        Dashboard
      </h2>

      <div className="quote-banner">
        <div className="quote-icon" aria-hidden="true">
          ✨
        </div>
        <div>
          <span className="quote-label">Daily Positive Quote</span>
          <p className="quote-text">“{quote}”</p>
        </div>
      </div>

      <div className="overview-grid">
        <div className="card progress-card">
          <div className="card-header">
            <h3>Today&apos;s Task Completion</h3>
            <span className="muted small">{dateLabel}</span>
          </div>
          <div className="donut-wrapper">
            <Donut value={stats.pctComplete} label="Completed" />
            <div className="donut-legend">
              <div className="legend-item">
                <span className="dot green" />
                <span>
                  Completed: <strong>{stats.complete}</strong> ({stats.pctComplete}%)
                </span>
              </div>
              <div className="legend-item">
                <span className="dot red" />
                <span>
                  Incomplete: <strong>{stats.incomplete}</strong> ({stats.pctIncomplete}%)
                </span>
              </div>
              <div className="legend-item">
                <span className="dot blue" />
                <span>
                  Pending Work: <strong>{pending.length}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card reminder-summary-card">
          <div className="card-header">
            <h3>Upcoming Smart Reminders</h3>
            <span className="badge badge-blue">5-Min &amp; Exact Alerts</span>
          </div>
          {reminders.length === 0 ? (
            <p className="empty-state">
              {stats.total === 0
                ? 'No tasks scheduled for today yet.'
                : '🎉 All scheduled tasks are completed!'}
            </p>
          ) : (
            <ul className="reminder-list">
              {reminders.map((event) => (
                <li key={event.id} className="reminder-item">
                  <div>
                    <strong>{event.title}</strong>
                    <div className="muted small">
                      Start: {formatDateTime(event.start)} · Deadline: {formatDateTime(event.deadline)}
                    </div>
                  </div>
                  <span className="badge badge-blue">-5m &amp; Exact</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="section-heading">
        <h3>Workspace Modules</h3>
        <p className="muted small">Click any module below to open its dedicated page</p>
      </div>

      <div className="hub-grid">
        {modules.map((module) => (
          <button
            key={module.key}
            type="button"
            className="hub-card"
            onClick={() => onNavigate(module.key)}
          >
            <div className={`hub-icon ${module.tone}`} aria-hidden="true">
              {module.icon}
            </div>
            <div className="hub-info">
              <h4>{module.title}</h4>
              <p>{module.text}</p>
            </div>
            <span className="hub-arrow" aria-hidden="true">
              →
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
