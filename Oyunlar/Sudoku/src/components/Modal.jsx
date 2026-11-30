import { useEffect } from 'react';
import { CloseIcon } from './Icons.jsx';

/** Ortak pencere: arka plan, başlık, kapat butonu. Escape ile kapanır. */
export default function Modal({ title, icon, onClose, children, wide = false }) {
  useEffect(() => {
    if (!onClose) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-head">
          <h2 id="modal-title">
            {icon}
            {title}
          </h2>
          {onClose && (
            <button type="button" className="modal-close" onClick={onClose} aria-label="Kapat">
              <CloseIcon size={20} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
