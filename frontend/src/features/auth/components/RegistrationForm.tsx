import { Info, LoaderCircle } from 'lucide-react';
import { authContent, registrationFields, registrationRules } from '../../../constants/auth';
import { InputField } from '../../../components/ui/InputField';
import { PasswordField } from '../../../components/ui/PasswordField';
import { useRegistrationForm } from '../hooks/useRegistrationForm';
import { AccountTypePicker } from './AccountTypePicker';
import { PasswordLength } from './PasswordLength';

export function RegistrationForm() {
  const { register, formState: { errors, isSubmitting }, password, selectedAccountType, isPreviewValidated, submitRegistration, clearPreviewNotice } = useRegistrationForm();

  return (
    <div className="registration-panel">
      <div className="registration-heading"><h1>{authContent.title}</h1><p>{authContent.description}</p></div>
      <form onSubmit={submitRegistration} onChange={clearPreviewNotice} noValidate aria-describedby="registration-preview-note">
        <AccountTypePicker register={register} selectedAccountType={selectedAccountType} />
        <div className="registration-fields">
          {registrationFields.map((field) => <InputField key={field.name} {...field} {...register(field.name)} error={errors[field.name]?.message} required />)}
          <PasswordField label={authContent.passwordLabel} placeholder={authContent.passwordPlaceholder} {...register('password')} autoComplete="new-password" maxLength={registrationRules.maximumPasswordLength} error={errors.password?.message} required />
          <PasswordField label={authContent.confirmPasswordLabel} placeholder={authContent.confirmPasswordPlaceholder} {...register('confirmPassword')} autoComplete="new-password" maxLength={registrationRules.maximumPasswordLength} error={errors.confirmPassword?.message} required />
        </div>
        <PasswordLength password={password} /><p className="registration-password-hint">{authContent.passwordHint}</p>
        <button className="button button--primary registration-submit" type="submit" disabled={isSubmitting}>{isSubmitting && <LoaderCircle size={16} className="registration-spinner" aria-hidden="true" />}{isSubmitting ? authContent.submittingLabel : authContent.submitLabel}</button>
        <div aria-live="polite" aria-atomic="true">{Object.keys(errors).length > 0 && <p className="registration-feedback registration-feedback--error">{authContent.errorSummary}</p>}{isPreviewValidated && <p className="registration-feedback">{authContent.validMessage}</p>}</div>
        <p className="registration-sign-in">{authContent.signInPrompt} <a href="/login">{authContent.signInLabel}</a></p>
        <p className="registration-preview-note" id="registration-preview-note"><Info size={14} aria-hidden="true" />{authContent.previewNote}</p>
      </form>
    </div>
  );
}
