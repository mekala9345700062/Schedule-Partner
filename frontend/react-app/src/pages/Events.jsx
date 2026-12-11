import { useState } from 'react';
import EventModal from '../components/EventModal';
import { formatDateTime } from '../lib/dates';
import { useApp } from '../store/AppStore';

export default function Events() {
  const {
    state,
    todayEvents,
    lockedEvents,
    isLocked,
    setEventStatus,
    promptDeadline,
    exportEvent,
    deleteEvent,
    clearPastEvents,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (event) => {
    if (isLocked(event)) return;
    setEditing(event);
    setModalOpen(true);
  };

  const rows = [...todayEvents, ...lockedEvents];
  const calendarEnabled = state.permissions.calendar;

  return (
    <section className="page-view active" aria-labelledby="events-title">
      <div className="page-header">
        <div>
          <h2 id="events-title">Events &amp; Schedule</h2>
          <p className="muted">
            Manage your events in rows and columns. Start-to-deadline alerts trigger 5 minutes before
            and at the exact time.
          </p>
        </div>
        <div className="page-actions">
          {lockedEvents.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={clearPastEvents}>
              Clear past events
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            + Add Event
          </button>
        </div>
      </div>

      <div className="events-layout">
        <div className="card table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Event / Task Name</th>
                  <th scope="col">Start Date &amp; Time</th>
                  <th scope="col">Deadline Date &amp; Time</th>
                  <th scope="col">Target Column</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-cell">
                      No events yet. Click <strong>+ Add Event</strong> to create one.
                    </td>
                  </tr>
                ) : (
                  rows.map((event) => {
                    const locked = isLocked(event);
                    return (
                      <tr key={event.id} className={locked ? 'row-locked' : ''}>
                        <td data-label="Event">
                          <strong>{event.title}</strong>
                        </td>
                        <td data-label="Start">{formatDateTime(event.start)}</td>
                        <td data-label="Deadline">{formatDateTime(event.deadline)}</td>
                        <td data-label="Target">
                          <span className="badge badge-blue">{event.target}</span>
                        </td>
                        <td data-label="Status">
                          <span
                            className={`badge ${
                              event.status === 'complete' ? 'badge-green' : 'badge-red'
                            }`}
                          >
                            {event.status === 'complete' ? 'Completed' : 'Incomplete'}
                          </span>
                          {locked && <span className="badge badge-locked ml-4">🔒 Locked</span>}
                        </td>
                        <td data-label="Actions">
                          <div className="row-actions">
                            {locked ? (
                              <span className="muted small">Read-only (day ended)</span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() =>
                                    setEventStatus(
                                      event.id,
                                      event.status === 'complete' ? 'incomplete' : 'complete'
                                    )
                                  }
                                >
                                  {event.status === 'complete' ? 'Mark Incomplete' : 'Complete'}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => promptDeadline(event.id)}
                                  title="Simulate the deadline message"
                                >
                                  ⏰ Prompt
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => openEdit(event)}
                                >
                                  Edit
                                </button>
                              </>
                            )}
                            {calendarEnabled && (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => exportEvent(event.id)}
                                title="Download as .ics calendar file"
                              >
                                📅 Export
                              </button>
                            )}
                            {!locked && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => deleteEvent(event.id)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="side-action-rail">
          <button type="button" className="side-plus-btn" title="Add New Event" onClick={openAdd}>
            <span aria-hidden="true">+</span>
            <small>Add Event</small>
          </button>
        </aside>
      </div>

      <EventModal open={modalOpen} event={editing} onClose={() => setModalOpen(false)} />
    </section>
  );
}
