import { useEffect, useId, useRef, type ReactNode } from 'react';
import { getText } from '../../lib/texts';
import './MessageDialog.scss';

interface MessageDialogProps {
  type: 'success' | 'error';
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function MessageDialog({ type, title, children, onClose }: MessageDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // The native modal keeps the focus inside and closes with Esc.
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`message-dialog message-dialog-${type}`}
      role={type === 'error' ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <header>
        <h3 id={titleId}>{title}</h3>
        <button type="button" aria-label={getText('close')} onClick={() => dialogRef.current?.close()}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
