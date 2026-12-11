export default function Donut({ value, label = 'Completed' }) {
  const clamped = Math.min(100, Math.max(0, Math.round(value || 0)));
  const degrees = (clamped / 100) * 360;

  return (
    <div
      className="donut-chart"
      role="img"
      aria-label={`${clamped}% ${label.toLowerCase()}`}
      style={{
        background: `conic-gradient(var(--green) 0deg ${degrees}deg, var(--red) ${degrees}deg 360deg)`,
      }}
    >
      <div className="donut-hole">
        <span className="donut-percent">{clamped}%</span>
        <span className="donut-sub">{label}</span>
      </div>
    </div>
  );
}
