export default function Logo({ variant = 'normal' }) {
  const className = ['brand-logo', variant !== 'normal' ? variant : ''].filter(Boolean).join(' ');

  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="8" width="40" height="36" rx="8" fill="#2563EB" />
        <rect x="4" y="8" width="40" height="12" rx="8" fill="#1D4ED8" />
        {variant !== 'small' && (
          <>
            <rect x="14" y="4" width="4" height="8" rx="2" fill="#93C5FD" />
            <rect x="30" y="4" width="4" height="8" rx="2" fill="#93C5FD" />
          </>
        )}
        <path
          d="M16 29L21.5 34.5L33 23"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
