import { authContent, registrationRules } from '../../constants/auth';
import '../../styles/password-length.css';

export function PasswordLength({ password }: { password: string }) {
  const lengthLevel = password.length === 0 ? 0 : password.length < registrationRules.minimumPasswordLength ? 1 : password.length < registrationRules.longPasswordLength ? 2 : 3;

  return <div className="password-length"><span>{authContent.passwordLengthLabel}</span><span className="password-length-bars" aria-hidden="true">{[1, 2, 3].map((level) => <i className={lengthLevel >= level ? 'is-filled' : ''} key={level} />)}</span><strong>{authContent.passwordLengthStates[lengthLevel]}</strong></div>;
}
