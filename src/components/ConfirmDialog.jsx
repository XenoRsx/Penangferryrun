import React, { useEffect, useId } from 'react';

/**
 * Confirmation dialog before destructive actions (delete / reset).
 * Reuses the existing modal classes so styling stays consistent with the Admin Portal.
 */
export default function ConfirmDialog({
  open,
  title = 'Confirm deletion',
  message = '',
  detail = '',
  confirmLabel = 'Yes, delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCancel?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div
        className="modal-card confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <span className="confirm-dialog-badge">Warning</span>
            <h3 id={titleId}>{title}</h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            ×
          </button>
        </div>
        <p className="confirm-dialog-message">{message}</p>
        {detail && <p className="confirm-dialog-note">{detail}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={onCancel}
            autoFocus
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
