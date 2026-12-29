import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Link2 } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { queryKeys } from '../../../constants/api';
import { leadFormSetupContent } from '../../../constants/lead-form';
import { publishingContent } from '../../../constants/live-workspace';
import { publicFormPath } from '../../../constants/routes';
import { getErrorMessage } from '../../../lib/api-client';
import { publishLeadForm } from '../../../services/workspace-api';
import type { ApiWorkspace } from '../../../types/api';
import { CopyField } from './CopyField';

interface FormPublishingProps { formId: string; isPublished: boolean; hasUnsavedChanges: boolean }

export function FormPublishing({ formId, isPublished, hasUnsavedChanges }: FormPublishingProps) {
  const queryClient = useQueryClient();
  const publication = useMutation({
    mutationFn: publishLeadForm,
    onSuccess: (leadForm) => queryClient.setQueryData<ApiWorkspace>(queryKeys.workspace, (workspace) => workspace && { ...workspace, leadForm }),
  });
  const formUrl = `${window.location.origin}${publicFormPath(formId)}`;
  const embedCode = `<iframe src="${formUrl}" title="Request a website audit" width="100%" height="900" style="border:0"></iframe>`;

  return (
    <section className="setup-publishing" aria-labelledby="setup-publishing-title">
      <Link2 size={21} aria-hidden="true" />
      <div>
        <h2 id="setup-publishing-title">{leadFormSetupContent.distributionTitle}</h2>
        <p>{isPublished ? publishingContent.publishedDescription : publishingContent.notPublishedDescription}</p>
        {hasUnsavedChanges && <p>{publishingContent.saveFirst}</p>}
        {isPublished && <><CopyField label={publishingContent.linkLabel} value={formUrl} /><CopyField label={publishingContent.embedLabel} value={embedCode} /></>}
        <div className="setup-publishing-actions">
          <button className={`button ${isPublished ? 'button--secondary' : 'button--primary'}`} type="button" disabled={publication.isPending} onClick={() => publication.mutate(!isPublished)}>
            {isPublished ? publishingContent.unpublish : publishingContent.publish}
          </button>
          {isPublished && <a className="button button--secondary" href={formUrl} target="_blank" rel="noopener">{publishingContent.open}<ArrowUpRight size={15} aria-hidden="true" /></a>}
        </div>
        {publication.isError && <p className="input-field-error" role="alert">{getErrorMessage(publication.error)}</p>}
      </div>
      <StatusBadge tone={isPublished ? 'success' : 'neutral'}>{isPublished ? publishingContent.published : publishingContent.notPublished}</StatusBadge>
    </section>
  );
}
