import { Mail } from 'lucide-react';
import { InputField } from '../../../components/ui/InputField';
import { passwordRecoveryContent, signInContent, signInValidation } from '../../../constants/sign-in';
import { SubmitButton } from './SubmitButton';
import { usePasswordRecoveryForm } from '../hooks/usePasswordRecoveryForm';

export function PasswordRecoveryForm({ onBackToSignIn }: { onBackToSignIn: () => void }) {
  const { register, formState: { errors, isSubmitting }, submitPasswordRecovery, isSent } = usePasswordRecoveryForm();

  return (
    <div className="sign-in-panel">
      <div className="sign-in-intro"><span>{passwordRecoveryContent.eyebrow}</span></div>
      <div className="registration-heading"><h1>{passwordRecoveryContent.title}</h1><p>{passwordRecoveryContent.description}</p></div>
      <form onSubmit={submitPasswordRecovery} noValidate>
        <InputField label={signInContent.emailLabel} placeholder={signInContent.emailPlaceholder} {...register('email')} type="email" autoComplete="email" icon={Mail} maxLength={signInValidation.maximumEmailLength} error={errors.email?.message} required autoFocus />
        <div className="recovery-submit"><SubmitButton label={passwordRecoveryContent.submitLabel} pendingLabel={passwordRecoveryContent.submittingLabel} isPending={isSubmitting} /></div>
        <div aria-live="polite" aria-atomic="true">{errors.root && <p className="registration-feedback registration-feedback--error">{errors.root.message}</p>}{isSent && <p className="registration-feedback">{passwordRecoveryContent.sentMessage}</p>}</div>
        <button type="button" className="recovery-back-link" onClick={onBackToSignIn}>{passwordRecoveryContent.backLabel}</button>
      </form>
    </div>
  );
}
