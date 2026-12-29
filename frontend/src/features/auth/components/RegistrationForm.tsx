import { Link } from 'react-router-dom';
import { signInRoute } from '../../../constants/routes';
import { SubmitButton } from './SubmitButton';
import { authContent, registrationFields, registrationRules } from '../../../constants/auth';
import { InputField } from '../../../components/ui/InputField';
import { PasswordField } from '../../../components/ui/PasswordField';
import { useRegistrationForm } from '../hooks/useRegistrationForm';
import { PasswordLength } from '../../../components/ui/PasswordLength';

export function RegistrationForm() {
  const { register, formState: { errors, isSubmitting }, password, sentTo, submitRegistration } = useRegistrationForm();

  if (sentTo) {
    return (
      <div className="registration-panel">
        <div className="registration-heading" role="status"><h1>{authContent.sentTitle}</h1><p>{authContent.sentMessage(sentTo)}</p></div>
        <p className="registration-sign-in"><Link to={signInRoute}>{authContent.signInLabel}</Link></p>
      </div>
    );
  }

  return (
    <div className="registration-panel">
      <div className="registration-heading"><h1>{authContent.title}</h1><p>{authContent.description}</p></div>
      <form onSubmit={submitRegistration} noValidate>
        <div className="registration-fields">
          {registrationFields.map((field) => <InputField key={field.name} {...field} {...register(field.name)} error={errors[field.name]?.message} required />)}
          <PasswordField label={authContent.passwordLabel} placeholder={authContent.passwordPlaceholder} {...register('password')} autoComplete="new-password" maxLength={registrationRules.maximumPasswordLength} error={errors.password?.message} required />
          <PasswordField label={authContent.confirmPasswordLabel} placeholder={authContent.confirmPasswordPlaceholder} {...register('confirmPassword')} autoComplete="new-password" maxLength={registrationRules.maximumPasswordLength} error={errors.confirmPassword?.message} required />
        </div>
        <PasswordLength password={password} /><p className="registration-password-hint">{authContent.passwordHint}</p>
        <SubmitButton label={authContent.submitLabel} pendingLabel={authContent.submittingLabel} isPending={isSubmitting} />
        <div aria-live="polite" aria-atomic="true">{Object.keys(errors).length > 0 && <p className="registration-feedback registration-feedback--error">{errors.root?.message ?? authContent.errorSummary}</p>}</div>
        <p className="registration-sign-in">{authContent.signInPrompt} <Link to={signInRoute}>{authContent.signInLabel}</Link></p>
      </form>
    </div>
  );
}
