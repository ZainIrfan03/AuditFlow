import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Dialog } from '../../../components/ui/Dialog';
import { TextField } from '../../../components/ui/TextField';
import { workspaceReportsContent } from '../../../constants/workspace-reports';
import { reportSummarySchema } from '../schemas/report-summary';
import type { ReportSummaryValues } from '../schemas/report-summary';

interface ReportSummaryDialogProps { summary: string; onSave: (summary: string) => void; onClose: () => void }

export function ReportSummaryDialog({ summary, onSave, onClose }: ReportSummaryDialogProps) {
  const { control, handleSubmit, formState: { errors } } = useForm<ReportSummaryValues>({
    resolver: zodResolver(reportSummarySchema), defaultValues: { summary },
  });

  return (
    <Dialog title={workspaceReportsContent.editSummary} description={workspaceReportsContent.summaryHint} onClose={onClose}>
      <form className="report-summary-form" noValidate onSubmit={handleSubmit((values) => { onSave(values.summary); onClose(); })}>
        <Controller control={control} name="summary" render={({ field: { onChange, ref, ...field } }) => (
          <TextField {...field} inputRef={ref} onValueChange={onChange} label={workspaceReportsContent.summaryLabel} multiline required error={errors.summary?.message} />
        )} />
        <div className="report-dialog-actions">
          <button className="button button--secondary" type="button" onClick={onClose}>{workspaceReportsContent.cancel}</button>
          <button className="button button--primary" type="submit">{workspaceReportsContent.saveSummary}</button>
        </div>
      </form>
    </Dialog>
  );
}
