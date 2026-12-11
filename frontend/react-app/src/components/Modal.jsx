import { useEffect, useRef } from 'react';

/**
 * Accessible modal: closes on Escape (when allowed), traps initial focus,
 * restores focus on close and prevents background scrolling.
 */
export default function Modal({ open, title, onClose, children, labelledBy = 'modal-title' }) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const card = cardRef.current;
    const focusable = card?.querySelector(
      'input:not([type="hidden"]), select, textarea, button:not([disabled])'
    );
    focusable?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) onClose();
    };
    const onBackdrop = (event) => {
      if (event.target === event.currentTarget && onClose) onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    const backdrop = card?.parentElement;
    backdrop?.addEventListener('mousedown', onBackdrop);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      backdrop?.removeEventListener('mousedown', onBackdrop);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="modal-card" ref={cardRef}>
        <div className="modal-header">
          <h3 id={labelledBy}>{title}</h3>
          {onClose && (
            <button type="button" className="btn-icon" aria-label="Close dialog" onClick={onClose}>
              ✕
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
