import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../../components/ui/Dialog';
import { SelectField } from '../../../components/ui/SelectField';
import { businessCategoryOptions } from '../../../constants/business-categories';
import { leadActionsContent } from '../../../constants/lead-actions';
import { liveAuditContent } from '../../../constants/live-workspace';
import type { BusinessCategory, BusinessCategoryName } from '../../../types/audit';
import { runAuditSchema } from '../schemas/run-audit';
import type { RunAuditValues } from '../schemas/run-audit';

interface RunAuditDialogProps {
  isLive: boolean;
  manualCategory?: BusinessCategoryName;
  lastCategory?: BusinessCategory;
  onQueue: (category?: BusinessCategoryName) => void;
  onCancel: () => void;
}

export function RunAuditDialog({ isLive, manualCategory, lastCategory, onQueue, onCancel }: RunAuditDialogProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<RunAuditValues>({
    resolver: zodResolver(runAuditSchema), defaultValues: { category: manualCategory ?? '' },
  });

  return (
    <Dialog title={leadActionsContent.runTitle} description={isLive ? liveAuditContent.runDescription : leadActionsContent.runDescription} onClose={onCancel}>
      <form className="run-audit-form" noValidate onSubmit={handleSubmit(({ category }) => onQueue(category || undefined))}>
        <SelectField label={leadActionsContent.categoryLabel} options={businessCategoryOptions} {...register('category')} error={errors.category?.message} />
        <p>{leadActionsContent.categoryHint}</p>
        {lastCategory?.source === 'general' && <p>{leadActionsContent.generalProfile}</p>}
        <div className="run-audit-actions">
          <button className="button button--secondary" type="button" onClick={onCancel}>{leadActionsContent.cancel}</button>
          <button className="button button--primary" type="submit">{isLive ? liveAuditContent.queueAudit : leadActionsContent.queueAudit}</button>
        </div>
      </form>
    </Dialog>
  );
}
