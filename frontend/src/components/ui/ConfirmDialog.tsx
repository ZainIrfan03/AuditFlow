import type { ReactNode } from 'react';
import { Dialog } from './Dialog';
import '../../styles/unsaved-changes-dialog.css';

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}

export function ConfirmDialog({ title, description, confirmLabel, cancelLabel, onConfirm, onCancel, children }: ConfirmDialogProps) {
  return (
    <Dialog title={title} description={description} onClose={onCancel}>
      {children}
      <div className="unsaved-dialog-actions">
        <button className="button button--secondary" type="button" onClick={onCancel} autoFocus={!children}>{cancelLabel}</button>
        <button className="button button--danger" type="button" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Dialog>
  );
}
