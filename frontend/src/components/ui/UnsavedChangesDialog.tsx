import { uiContent } from '../../constants/ui';
import { Dialog } from './Dialog';
import '../../styles/unsaved-changes-dialog.css';

export function UnsavedChangesDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <Dialog title={uiContent.unsavedTitle} description={uiContent.unsavedDescription} onClose={onStay}>
      <div className="unsaved-dialog-actions">
        <button className="button button--secondary" type="button" onClick={onLeave}>{uiContent.leaveWithoutSaving}</button>
        <button className="button button--primary" type="button" onClick={onStay} autoFocus>{uiContent.continueEditing}</button>
      </div>
    </Dialog>
  );
}
