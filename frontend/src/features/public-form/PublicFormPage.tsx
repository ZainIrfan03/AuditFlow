import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { PageLoading } from '../../components/ui/PageLoading';
import { ServiceError } from '../../components/ui/ServiceError';
import { queryKeys } from '../../constants/api';
import { publicFormContent } from '../../constants/public-form';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ApiError } from '../../lib/api-client';
import { getInitials } from '../../lib/initials';
import { readPublicForm } from '../../services/public-form-api';
import { readableColor } from '../lead-form/lib/readable-color';
import { RequestAuditForm } from './components/RequestAuditForm';
import './styles/public-form.css';

export function PublicFormPage() {
  const { formId = '' } = useParams();
  const { data: form, error, isPending, refetch } = useQuery({ queryKey: queryKeys.publicForm(formId), queryFn: () => readPublicForm(formId), retry: false });
  useDocumentTitle(form?.heading ?? publicFormContent.pageTitle);

  if (isPending) return <PageLoading />;
  if (!form) {
    const isMissing = error instanceof ApiError && (error.status === 404 || error.status === 422);
    if (!isMissing) return <ServiceError error={error} onRetry={() => void refetch()} />;
    return <main className="public-form-page"><div className="public-form-card"><h1>{publicFormContent.unavailable}</h1><p>{publicFormContent.unavailableDescription}</p></div></main>;
  }

  return (
    <main className="public-form-page">
      <div className="public-form-brand">
        {form.logoDataUrl ? <img src={form.logoDataUrl} alt="" /> : <span style={{ background: form.brandColor, color: readableColor(form.brandColor) }} aria-hidden="true">{getInitials(form.agencyName)}</span>}
        <strong>{form.agencyName}</strong>
      </div>
      <div className="public-form-card"><RequestAuditForm formId={formId} form={form} /></div>
    </main>
  );
}
