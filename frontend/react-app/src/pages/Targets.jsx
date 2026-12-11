import { useState } from 'react';
import EventModal from '../components/EventModal';
import { TARGET_COLUMNS } from '../lib/content';
import { formatDateTime } from '../lib/dates';
import { useApp } from '../store/AppStore';

export default function Targets() {
  const { todayEvents } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section className="page-view active" aria-labelledby="targets-title">
      <div className="page-header">
        <div>
          <h2 id="targets-title">Daily Target Columns</h2>
          <p className="muted">
            Target columns hold today&apos;s scheduled events and their fixed deadlines.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Add Target Event
        </button>
      </div>

      <div className="target-columns-grid">
        {TARGET_COLUMNS.map((column) => {
          const items = todayEvents.filter((event) => event.target === column);
          return (
            <div key={column} className="target-col">
              <div className="target-col-header">
                <h4>{column}</h4>
                <span className="badge badge-blue">
                  {items.length} {items.length === 1 ? 'Task' : 'Tasks'}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="empty-state small">No events assigned to {column}.</p>
              ) : (
                items.map((event) => (
                  <div key={event.id} className="target-item">
                    <div className="target-item-head">
                      <strong>{event.title}</strong>
                      <span
                        className={`badge ${
                          event.status === 'complete' ? 'badge-green' : 'badge-red'
                        }`}
                      >
                        {event.status === 'complete' ? 'Done' : 'Pending'}
                      </span>
                    </div>
                    <div className="muted small target-item-times">
                      Start: {formatDateTime(event.start)}
                      <br />
                      Deadline: {formatDateTime(event.deadline)}
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>

      <EventModal open={modalOpen} event={null} onClose={() => setModalOpen(false)} />
    </section>
  );
}
