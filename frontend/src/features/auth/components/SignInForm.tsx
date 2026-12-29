import { Link } from 'react-router-dom';
import { registerRoute } from '../../../constants/routes';
import { SubmitButton } from './SubmitButton';
import { Mail } from 'lucide-react';
import { InputField } from '../../../components/ui/InputField';
import { PasswordField } from '../../../components/ui/PasswordField';
import { signInContent, signInValidation } from '../../../constants/sign-in';
import { useSignInForm } from '../hooks/useSignInForm';

export function SignInForm({ onForgotPassword }: { onForgotPassword: () => void }) {
  const { register, formState: { errors, isSubmitting }, submitSignIn } = useSignInForm();

  return (
    <div className="sign-in-panel">
      <div className="sign-in-intro"><span>{signInContent.eyebrow}</span></div>
      <div className="registration-heading"><h1>{signInContent.title}</h1><p>{signInContent.description}</p></div>
      <form onSubmit={submitSignIn} noValidate>
        <div className="sign-in-fields">
          <InputField label={signInContent.emailLabel} placeholder={signInContent.emailPlaceholder} {...register('email')} type="email" autoComplete="username" icon={Mail} maxLength={signInValidation.maximumEmailLength} error={errors.email?.message} required />
          <div className="sign-in-password"><PasswordField label={signInContent.passwordLabel} placeholder={signInContent.passwordPlaceholder} {...register('password')} autoComplete="current-password" maxLength={signInValidation.maximumPasswordLength} error={errors.password?.message} required /><button className="forgot-password-link" type="button" onClick={onForgotPassword}>{signInContent.forgotPasswordLabel}</button></div>
        </div>
        <SubmitButton label={signInContent.submitLabel} pendingLabel={signInContent.submittingLabel} isPending={isSubmitting} />
        <div aria-live="polite" aria-atomic="true">{Object.keys(errors).length > 0 && <p className="registration-feedback registration-feedback--error">{errors.root?.message ?? signInContent.errorSummary}</p>}</div>
        <p className="registration-sign-in sign-in-create">{signInContent.createPrompt} <Link to={registerRoute}>{signInContent.createLabel}</Link></p>
      </form>
    </div>
  );
}
