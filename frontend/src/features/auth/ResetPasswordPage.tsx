import { Link, useLocation } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { PasswordField } from '../../components/ui/PasswordField';
import { PasswordLength } from '../../components/ui/PasswordLength';
import { confirmRegistrationContent, missingLinkMessage, resetPasswordContent } from '../../constants/account-links';
import { authContent, registrationRules } from '../../constants/auth';
import { signInRoute } from '../../constants/routes';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SubmitButton } from './components/SubmitButton';
import { useResetPasswordForm } from './hooks/useResetPasswordForm';
import { readLinkToken } from './lib/link-token';
import './styles/auth.css';

export function ResetPasswordPage() {
  useDocumentTitle(resetPasswordContent.title);
  const token = readLinkToken(useLocation().hash);
  const { register, newPassword, submitNewPassword, isChanged, formState: { errors, isSubmitting } } = useResetPasswordForm(token);
  const passwordProps = { autoComplete: 'new-password', maxLength: registrationRules.maximumPasswordLength, required: true };
  const errorMessage = token ? errors.root?.message : missingLinkMessage;

  return (
    <AuthLayout>
      <div className="auth-card auth-card--single">
        <div className="registration-panel">
          <div className="registration-heading" role="status">
            <h1>{isChanged ? resetPasswordContent.successTitle : resetPasswordContent.title}</h1>
            <p>{isChanged ? resetPasswordContent.successDescription : resetPasswordContent.description}</p>
          </div>
          {!isChanged && token && (
            <form className="reset-password-form" onSubmit={submitNewPassword} noValidate>
              <PasswordField label={resetPasswordContent.newPassword} {...register('newPassword')} {...passwordProps} hint={authContent.passwordHint} error={errors.newPassword?.message} />
              <PasswordLength password={newPassword} />
              <PasswordField label={resetPasswordContent.confirmPassword} {...register('confirmPassword')} {...passwordProps} error={errors.confirmPassword?.message} />
              <SubmitButton label={resetPasswordContent.submitLabel} pendingLabel={resetPasswordContent.submittingLabel} isPending={isSubmitting} />
            </form>
          )}
          {errorMessage && <p className="registration-feedback registration-feedback--error" role="alert">{errorMessage}</p>}
          {(isChanged || errorMessage) && <Link className="button button--secondary registration-submit" to={signInRoute}>{confirmRegistrationContent.signIn}</Link>}
        </div>
      </div>
    </AuthLayout>
  );
}
