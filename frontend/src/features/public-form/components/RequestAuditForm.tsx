import type { CSSProperties } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { InputField } from '../../../components/ui/InputField';
import { leadFormSetupContent } from '../../../constants/lead-form';
import { auditScopeOptions, leadFormFields } from '../../../constants/leads';
import { publicFormContent } from '../../../constants/public-form';
import type { PublicForm } from '../../../types/api';
import { readableColor } from '../../lead-form/lib/readable-color';
import { usePublicForm } from '../hooks/usePublicForm';

export function RequestAuditForm({ formId, form }: { formId: string; form: PublicForm }) {
  const { register, submitRequest, isSent, formState: { errors, isSubmitting } } = usePublicForm(formId, form.requireContactName);
  const hiddenFields = { phone: !form.showPhone, location: !form.showLocation, mapsUrl: !form.showMapsUrl } as Record<string, boolean>;

  if (isSent) {
    return (
      <div className="public-form-success" role="status">
        <CheckCircle2 size={34} aria-hidden="true" />
        <h1>{publicFormContent.successTitle}</h1>
        <p>{publicFormContent.success(form.agencyName)}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submitRequest} noValidate>
      <h1>{form.heading}</h1>
      <p>{form.description}</p>
      <small>{publicFormContent.privacy}</small>
      {leadFormFields.filter(({ name }) => !hiddenFields[name]).map(({ name, ...field }) => {
        const isRequired = name === 'contactName' ? form.requireContactName : 'required' in field;
        const { label, placeholder } = leadFormSetupContent.previewFields[name];
        return (
          <InputField key={name} {...field} {...register(name)} placeholder={placeholder} required={isRequired} fullWidth
            label={isRequired ? label : `${label} ${publicFormContent.optional}`} error={errors[name]?.message} />
        );
      })}
      <input className="public-form-extra" {...register('faxNumber')} aria-hidden="true" tabIndex={-1} autoComplete="off" />
      <p className="public-form-scope"><Info size={16} aria-hidden="true" />{leadFormSetupContent.scopePrefix}: {auditScopeOptions.find(({ value }) => value === form.auditScope)?.label}</p>
      {errors.root && <p className="input-field-error" role="alert">{errors.root.message}</p>}
      <button className="button public-form-submit" type="submit" disabled={isSubmitting} style={{ background: form.brandColor, color: readableColor(form.brandColor) } as CSSProperties}>
        {isSubmitting ? publicFormContent.submitting : publicFormContent.submit}
      </button>
    </form>
  );
}
