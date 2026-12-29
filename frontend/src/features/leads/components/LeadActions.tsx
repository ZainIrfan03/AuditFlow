import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleSlash, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { TextField } from '../../../components/ui/TextField';
import { leadActionsContent } from '../../../constants/lead-actions';
import { availableAuditModules, liveAuditContent } from '../../../constants/live-workspace';
import { editLeadPath } from '../../../constants/routes';
import { useWorkspace } from '../../../contexts/workspace-context';
import { workflowContent } from '../../../constants/workspace-workflow';
import { getErrorMessage } from '../../../lib/api-client';
import { getAuditReadiness } from '../../../lib/audit-readiness';
import type { BusinessCategory, BusinessCategoryName } from '../../../types/audit';
import type { Lead } from '../../../types/lead';
import { addLeadSchema } from '../schemas/add-lead';
import { closeLeadSchema } from '../schemas/close-lead';
import type { CloseLeadValues } from '../schemas/close-lead';
import { RunAuditDialog } from './RunAuditDialog';

function CloseLeadDialog({ onCloseLead, onCancel }: { onCloseLead: (note: string) => void; onCancel: () => void }) {
  const { control, handleSubmit, formState: { errors } } = useForm<CloseLeadValues>({
    resolver: zodResolver(closeLeadSchema), defaultValues: { note: '' },
  });

  return (
    <ConfirmDialog title={leadActionsContent.closeTitle} description={leadActionsContent.closeDescription}
      confirmLabel={leadActionsContent.close} cancelLabel={leadActionsContent.cancel}
      onConfirm={handleSubmit(({ note }) => onCloseLead(note))} onCancel={onCancel}>
      <Controller control={control} name="note" render={({ field: { onChange, ref, ...field } }) => (
        <TextField {...field} inputRef={ref} onValueChange={onChange} label={leadActionsContent.noteLabel} multiline error={errors.note?.message} />
      )} />
    </ConfirmDialog>
  );
}

interface LeadActionsProps { lead: Lead; lastCategory?: BusinessCategory; onLeaveDrawer: () => void }

export function LeadActions({ lead, lastCategory, onLeaveDrawer }: LeadActionsProps) {
  const { isLive, saveLead, closeLead, deleteLead } = useWorkspace();
  const [actionError, setActionError] = useState('');
  const [openDialog, setOpenDialog] = useState<'audit' | 'close' | 'delete'>();
  const hideDialog = () => setOpenDialog(undefined);
  const savedValues = addLeadSchema.safeParse(lead);
  const isAuditInProgress = lead.auditStatus === 'queued' || lead.auditStatus === 'running';
  const readiness = getAuditReadiness(lead, isLive ? availableAuditModules : undefined);
  const canRunAudit = savedValues.success && readiness.some(({ missing }) => !missing);
  const missingDetails = readiness.every(({ missing }) => missing === 'unavailable') ? liveAuditContent.unavailable : leadActionsContent.auditNeedsDetails;
  const auditBlocker = isAuditInProgress ? workflowContent.auditActive : canRunAudit ? '' : missingDetails;

  async function runAction(action: () => void | Promise<void>, onDone: () => void) {
    setActionError('');
    try {
      await action();
      onDone();
    } catch (error) {
      setActionError(getErrorMessage(error));
      hideDialog();
    }
  }

  function queueAudit(manualCategory?: BusinessCategoryName) {
    if (savedValues.success) void runAction(async () => { await saveLead({ ...savedValues.data, manualCategory }, true, lead.id); }, hideDialog);
  }

  return (
    <section className="lead-actions" aria-label={leadActionsContent.heading}>
      <button className="button button--secondary" type="button" disabled={Boolean(auditBlocker)} aria-describedby={auditBlocker ? 'lead-audit-blocker' : undefined} onClick={() => setOpenDialog('audit')}><RefreshCw size={15} aria-hidden="true" />{leadActionsContent.runAudit}</button>
      <Link className="button button--secondary" to={editLeadPath(lead.id)}><Pencil size={15} aria-hidden="true" />{leadActionsContent.edit}</Link>
      {!lead.closedAt && (
        <button className="button button--secondary" type="button" onClick={() => setOpenDialog('close')}><CircleSlash size={15} aria-hidden="true" />{leadActionsContent.close}</button>
      )}
      <button className="button button--secondary lead-delete" type="button" onClick={() => setOpenDialog('delete')}><Trash2 size={15} aria-hidden="true" />{leadActionsContent.delete}</button>
      {auditBlocker && <p id="lead-audit-blocker">{auditBlocker}</p>}
      {actionError && <p className="input-field-error" role="alert">{actionError}</p>}
      {openDialog === 'audit' && <RunAuditDialog isLive={isLive} manualCategory={lead.manualCategory} lastCategory={lastCategory} onQueue={queueAudit} onCancel={hideDialog} />}
      {openDialog === 'close' && <CloseLeadDialog onCloseLead={(note) => void runAction(() => closeLead(lead.id, note), hideDialog)} onCancel={hideDialog} />}
      {openDialog === 'delete' && (
        <ConfirmDialog title={leadActionsContent.deleteTitle} description={leadActionsContent.deleteDescription}
          confirmLabel={leadActionsContent.delete} cancelLabel={leadActionsContent.cancel}
          onConfirm={() => void runAction(() => deleteLead(lead.id), onLeaveDrawer)} onCancel={hideDialog} />
      )}
    </section>
  );
}
