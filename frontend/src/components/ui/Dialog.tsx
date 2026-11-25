import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { uiContent } from '../../constants/ui';
import '../../styles/dialog.css';

interface DialogProps { title: string; description?: string; onClose: () => void; children: ReactNode; variant?: 'modal' | 'drawer' }

export function Dialog({ title, description, onClose, children, variant = 'modal' }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const dialogElement = dialogRef.current;
    dialogElement?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { dialogElement?.close(); document.body.style.overflow = previousOverflow; };
  }, []);

  return <dialog ref={dialogRef} className={`shared-dialog shared-dialog--${variant}`} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="dialog-surface"><header className="dialog-header"><div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div><button type="button" className="dialog-close" aria-label={uiContent.closeDialog} onClick={onClose}><X size={19} /></button></header><div className="dialog-body">{children}</div></div></dialog>;
}
