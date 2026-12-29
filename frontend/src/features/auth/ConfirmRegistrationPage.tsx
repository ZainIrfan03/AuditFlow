import { useMutation } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { confirmRegistrationContent, missingLinkMessage } from '../../constants/account-links';
import { registerRoute, signInRoute } from '../../constants/routes';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getErrorMessage } from '../../lib/api-client';
import { confirmRegistration } from '../../services/auth-api';
import { SubmitButton } from './components/SubmitButton';
import { readLinkToken } from './lib/link-token';
import './styles/auth.css';

export function ConfirmRegistrationPage() {
  useDocumentTitle(confirmRegistrationContent.title);
  const token = readLinkToken(useLocation().hash);
  const confirmation = useMutation({ mutationFn: confirmRegistration });
  const errorMessage = !token ? missingLinkMessage : confirmation.isError ? getErrorMessage(confirmation.error) : '';

  return (
    <AuthLayout>
      <div className="auth-card auth-card--single">
        <div className="registration-panel">
          <div className="registration-heading" role="status">
            <h1>{confirmation.isSuccess ? confirmRegistrationContent.successTitle : confirmRegistrationContent.title}</h1>
            <p>{confirmation.isSuccess ? confirmRegistrationContent.successDescription : confirmRegistrationContent.description}</p>
          </div>
          {errorMessage && <p className="registration-feedback registration-feedback--error" role="alert">{errorMessage}</p>}
          {confirmation.isSuccess ? <Link className="button button--primary registration-submit" to={signInRoute}>{confirmRegistrationContent.signIn}</Link>
            : errorMessage ? <Link className="button button--secondary registration-submit" to={registerRoute}>{confirmRegistrationContent.startAgain}</Link>
            : <form onSubmit={(event) => { event.preventDefault(); confirmation.mutate(token); }}>
                <SubmitButton label={confirmRegistrationContent.submitLabel} pendingLabel={confirmRegistrationContent.submittingLabel} isPending={confirmation.isPending} />
              </form>}
        </div>
      </div>
    </AuthLayout>
  );
}
