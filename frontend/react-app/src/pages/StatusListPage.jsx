import { formatDateTime } from '../lib/dates';
import { useApp } from '../store/AppStore';

export default function StatusListPage({ mode }) {
  const { todayEvents, lockedEvents, setEventStatus } = useApp();
  const isComplete = mode === 'complete';
  const todayItems = todayEvents.filter((event) => event.status === mode);
  const lockedItems = lockedEvents.filter((event) => event.status === mode);

  return (
    <section className="page-view active" aria-labelledby="status-list-title">
      <div className="page-header">
        <div>
          <h2 id="status-list-title">{isComplete ? 'Complete List' : 'Incomplete List'}</h2>
          <p className="muted">
            {isComplete
              ? 'Tasks move here when you click Complete. Editable today only; previous days are locked.'
              : 'Tasks stay here until you click Complete. Editable today only; previous days are locked.'}
          </p>
        </div>
        <span className={`badge ${isComplete ? 'badge-green' : 'badge-red'}`}>
          {todayItems.length} {isComplete ? 'Completed' : 'Incomplete'}
        </span>
      </div>

      <div className="card table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task Name</th>
                <th>Target Column</th>
                <th>Deadline (24h)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {todayItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    {isComplete
                      ? 'No completed tasks yet. Click Complete on a task or use the deadline prompt to move it here.'
                      : 'Great job! No incomplete tasks remain for today.'}
                  </td>
                </tr>
              ) : (
                todayItems.map((event) => (
                  <tr key={event.id}>
                    <td data-label="Task Name">
                      <strong>{event.title}</strong>
                    </td>
                    <td data-label="Target Column">
                      <span className="badge badge-blue">{event.target}</span>
                    </td>
                    <td data-label="Deadline (24h)">{formatDateTime(event.deadline)}</td>
                    <td data-label="Status">
                      <span className={`badge ${isComplete ? 'badge-green' : 'badge-red'}`}>
                        {isComplete ? 'Completed' : 'Incomplete'}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div className="row-actions">
                        <span className="badge badge-blue">Editable Today</span>
                        <button
                          type="button"
                          className={`btn ${isComplete ? 'btn-outline' : 'btn-primary'} btn-sm`}
                          onClick={() =>
                            setEventStatus(event.id, isComplete ? 'incomplete' : 'complete')
                          }
                        >
                          {isComplete ? 'Move to Incomplete' : 'Mark Complete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {lockedItems.length > 0 && (
        <div className="card table-card" style={{ marginTop: 18 }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
            <h3 className="locked-heading" style={{ margin: 0 }}>
              Earlier days · read only
            </h3>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task Name</th>
                  <th>Target Column</th>
                  <th>Deadline (24h)</th>
                  <th>Status</th>
                  <th>Lock</th>
                </tr>
              </thead>
              <tbody>
                {lockedItems.map((event) => (
                  <tr key={event.id} className="row-locked">
                    <td data-label="Task Name">
                      <strong>{event.title}</strong>
                    </td>
                    <td data-label="Target Column">
                      <span className="badge badge-blue">{event.target}</span>
                    </td>
                    <td data-label="Deadline (24h)">{formatDateTime(event.deadline)}</td>
                    <td data-label="Status">
                      <span className={`badge ${isComplete ? 'badge-green' : 'badge-red'}`}>
                        {isComplete ? 'Completed' : 'Incomplete'}
                      </span>
                    </td>
                    <td data-label="Lock">
                      <span className="badge badge-locked">🔒 Locked (Day Ended)</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
