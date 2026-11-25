import { Info, LoaderCircle, Mail } from 'lucide-react';
import { InputField } from '../../../components/ui/InputField';
import { passwordRecoveryContent, signInContent, signInValidation } from '../../../constants/sign-in';
import { usePasswordRecoveryForm } from '../hooks/usePasswordRecoveryForm';

export function PasswordRecoveryForm({ onBackToSignIn }: { onBackToSignIn: () => void }) {
  const { register, formState: { errors, isSubmitting }, submitPasswordRecovery, isPreviewValidated, clearPreviewNotice } = usePasswordRecoveryForm();

  return (
    <div className="sign-in-panel">
      <div className="sign-in-intro"><span>{passwordRecoveryContent.eyebrow}</span></div>
      <div className="registration-heading"><h1>{passwordRecoveryContent.title}</h1><p>{passwordRecoveryContent.description}</p></div>
      <form onSubmit={submitPasswordRecovery} onChange={clearPreviewNotice} noValidate aria-describedby="recovery-preview-note">
        <InputField label={signInContent.emailLabel} placeholder={signInContent.emailPlaceholder} {...register('email')} type="email" autoComplete="email" icon={Mail} maxLength={signInValidation.maximumEmailLength} error={errors.email?.message} required autoFocus />
        <button className="button button--primary registration-submit recovery-submit" type="submit" disabled={isSubmitting}>{isSubmitting && <LoaderCircle size={16} className="registration-spinner" aria-hidden="true" />}{isSubmitting ? passwordRecoveryContent.submittingLabel : passwordRecoveryContent.submitLabel}</button>
        <div aria-live="polite" aria-atomic="true">{isPreviewValidated && <p className="registration-feedback">{passwordRecoveryContent.validMessage}</p>}</div>
        <button type="button" className="recovery-back-link" onClick={onBackToSignIn}>{passwordRecoveryContent.backLabel}</button>
        <p className="registration-preview-note" id="recovery-preview-note"><Info size={14} aria-hidden="true" />{passwordRecoveryContent.previewNote}</p>
      </form>
    </div>
  );
}
