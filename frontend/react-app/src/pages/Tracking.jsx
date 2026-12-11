import { shortDate, weekdayShort } from '../lib/dates';
import { useApp } from '../store/AppStore';

export default function Tracking() {
  const { state, today, stats } = useApp();

  const history = [...state.history]
    .filter((entry) => entry && entry.dayKey && Number.isFinite(Number(entry.pct)))
    .sort((a, b) => (a.dayKey < b.dayKey ? -1 : 1))
    .slice(-6)
    .map((entry) => ({
      key: entry.dayKey,
      pct: Math.min(100, Math.max(0, Math.round(Number(entry.pct)))),
      done: Math.max(0, Number(entry.done) || 0),
    }));

  const values = [...history, { key: today, pct: stats.pctComplete, done: stats.complete }];
  const average = Math.round(values.reduce((sum, item) => sum + item.pct, 0) / values.length);
  const best = values.reduce((top, item) => (item.pct > top.pct ? item : top), values[0]);
  const totalDone = values.reduce((sum, item) => sum + item.done, 0);

  return (
    <section className="page-view active" aria-labelledby="tracking-title">
      <div className="page-header">
        <div>
          <h2 id="tracking-title">Weekly &amp; Daily Performance Tracking</h2>
          <p className="muted">Track your consistency across the week with automated feedback.</p>
        </div>
      </div>

      <div className="tracking-stats-grid">
        <div className="card stat-box">
          <span className="muted small">Weekly Average</span>
          <strong className="stat-value">{average}%</strong>
        </div>
        <div className="card stat-box">
          <span className="muted small">Best Day This Week</span>
          <strong className="stat-value text-green">
            {weekdayShort(best.key)} · {best.pct}%
          </strong>
        </div>
        <div className="card stat-box">
          <span className="muted small">Tasks Completed</span>
          <strong className="stat-value text-blue">{totalDone}</strong>
        </div>
      </div>

      <div className="card">
        <h3>7-Day Completion Chart</h3>
        <div className="weekly-chart" role="img" aria-label={`Seven day completion chart, average ${average}%`}>
          {values.map((item) => {
            const tone = item.pct >= 80 ? 'high' : item.pct < 50 ? 'low' : '';
            const isToday = item.key === today;
            return (
              <div key={item.key} className={`bar-col ${isToday ? 'is-today' : ''}`}>
                <span className="small muted">{item.pct}%</span>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${tone}`}
                    style={{ height: `${item.pct}%` }}
                    title={`${shortDate(item.key)}: ${item.pct}%`}
                  />
                </div>
                <strong className="small">{isToday ? 'Today' : weekdayShort(item.key)}</strong>
              </div>
            );
          })}
        </div>
        <p className="muted small chart-note">
          Historical days are seeded sample data for this prototype; today is calculated live.
        </p>
      </div>

      <div className="card feedback-summary-box">
        <h3>Weekly Performance Feedback</h3>
        <p>
          {average >= 80
            ? `Strong week! Your weekly average is ${average}%, with your peak performance on ${weekdayShort(
                best.key
              )} (${best.pct}%). Keep protecting your morning targets to maintain this momentum.`
            : `Your weekly average is ${average}%. You performed best on ${weekdayShort(
                best.key
              )} (${best.pct}%). Try breaking large afternoon tasks into smaller deadlines and use the 5-minute pre-start alerts to boost consistency next week.`}
        </p>
      </div>
    </section>
  );
}
