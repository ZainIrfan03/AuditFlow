import { Info } from 'lucide-react';
import { PasswordField } from '../../../components/ui/PasswordField';
import { PasswordLength } from '../../../components/ui/PasswordLength';
import { authContent, registrationRules } from '../../../constants/auth';
import { liveWorkspaceContent } from '../../../constants/live-workspace';
import { passwordContent } from '../../../constants/password';
import { useChangePasswordForm } from '../hooks/useChangePasswordForm';

export function ChangePasswordForm() {
  const { register, watch, submitPassword, isLive, isDone, formState: { errors, isSubmitting } } = useChangePasswordForm();
  const passwordProps = { maxLength: registrationRules.maximumPasswordLength, required: true };

  return (
    <form className="settings-password" onSubmit={submitPassword} noValidate>
      <PasswordField label={passwordContent.current} {...register('currentPassword')} {...passwordProps} autoComplete="current-password" error={errors.currentPassword?.message} />
      <div>
        <PasswordField label={passwordContent.new} {...register('newPassword')} {...passwordProps} autoComplete="new-password" hint={authContent.passwordHint} error={errors.newPassword?.message} />
        <PasswordLength password={watch('newPassword')} />
      </div>
      <PasswordField label={passwordContent.confirm} {...register('confirmPassword')} {...passwordProps} autoComplete="new-password" error={errors.confirmPassword?.message} />
      <p className="settings-note"><Info size={16} aria-hidden="true" />{isLive ? liveWorkspaceContent.passwordNote : passwordContent.previewNote}</p>
      <button className="button button--primary" type="submit" disabled={isSubmitting}>{isLive ? liveWorkspaceContent.changePassword : passwordContent.submit}</button>
      {errors.root && <p className="input-field-error" role="alert">{errors.root.message}</p>}
      <div className="settings-password-result" role="status">{isDone && (isLive ? liveWorkspaceContent.passwordChanged : passwordContent.validMessage)}</div>
    </form>
  );
}
