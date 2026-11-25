import { Info, LoaderCircle, Mail } from 'lucide-react';
import { InputField } from '../../../components/ui/InputField';
import { PasswordField } from '../../../components/ui/PasswordField';
import { signInContent, signInValidation } from '../../../constants/sign-in';
import { useSignInForm } from '../hooks/useSignInForm';

export function SignInForm({ onForgotPassword }: { onForgotPassword: () => void }) {
  const { register, formState: { errors, isSubmitting }, submitSignIn, isPreviewValidated, clearPreviewNotice } = useSignInForm();

  return (
    <div className="sign-in-panel">
      <div className="sign-in-intro"><span>{signInContent.eyebrow}</span><a href="/#product">{signInContent.demoLabel}</a></div>
      <div className="registration-heading"><h1>{signInContent.title}</h1><p>{signInContent.description}</p></div>
      <form onSubmit={submitSignIn} onChange={clearPreviewNotice} noValidate aria-describedby="sign-in-preview-note">
        <div className="sign-in-fields">
          <InputField label={signInContent.emailLabel} placeholder={signInContent.emailPlaceholder} {...register('email')} type="email" autoComplete="username" icon={Mail} maxLength={signInValidation.maximumEmailLength} error={errors.email?.message} required />
          <div className="sign-in-password"><PasswordField label={signInContent.passwordLabel} placeholder={signInContent.passwordPlaceholder} {...register('password')} autoComplete="current-password" maxLength={signInValidation.maximumPasswordLength} error={errors.password?.message} required /><button className="forgot-password-link" type="button" onClick={onForgotPassword}>{signInContent.forgotPasswordLabel}</button></div>
        </div>
        <label className="sign-in-remember"><input type="checkbox" {...register('rememberMe')} /><span>{signInContent.rememberLabel}</span></label>
        <button className="button button--primary registration-submit" type="submit" disabled={isSubmitting}>{isSubmitting && <LoaderCircle size={16} className="registration-spinner" aria-hidden="true" />}{isSubmitting ? signInContent.submittingLabel : signInContent.submitLabel}</button>
        <div aria-live="polite" aria-atomic="true">{Object.keys(errors).length > 0 && <p className="registration-feedback registration-feedback--error">{signInContent.errorSummary}</p>}{isPreviewValidated && <p className="registration-feedback">{signInContent.validMessage}</p>}</div>
        <p className="registration-sign-in sign-in-create">{signInContent.createPrompt} <a href="/register">{signInContent.createLabel}</a></p>
        <p className="registration-preview-note" id="sign-in-preview-note"><Info size={14} aria-hidden="true" />{signInContent.previewNote}</p>
      </form>
    </div>
  );
}
