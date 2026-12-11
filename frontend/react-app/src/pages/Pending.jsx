import { useState } from 'react';
import PendingModal from '../components/PendingModal';
import { formatDeadline, isPastDeadline } from '../lib/dates';
import { useApp } from '../store/AppStore';

export default function Pending() {
  const { pending, remindPending, completePending } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section className="page-view active" aria-labelledby="pending-page-title">
      <div className="page-header">
        <div>
          <h2 id="pending-page-title">Pending Work</h2>
          <p className="muted">
            Track carry-over tasks in rows &amp; columns and receive a reminder as each reaches its deadline.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Add Pending Task
        </button>
      </div>

      <div className="card table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Pending Task Name</th>
                <th>Deadline (24h)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pending.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No pending work. Click <strong>+ Add Pending Task</strong> to track carry-over work.
                  </td>
                </tr>
              ) : (
                pending.map((task) => {
                  const overdue = isPastDeadline(task.deadline);
                  return (
                    <tr key={task.id}>
                      <td data-label="Pending Task Name">
                        <strong>{task.title}</strong>
                      </td>
                      <td data-label="Deadline (24h)">{formatDeadline(task.deadline)}</td>
                      <td data-label="Status">
                        <span className={`badge ${overdue ? 'badge-red' : 'badge-amber'}`}>
                          {overdue ? 'Overdue' : 'Deadline Reminder Active'}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => remindPending(task.id)}
                          >
                            Test Alert
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => completePending(task.id)}
                          >
                            Done
                          </button>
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

      <PendingModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}
