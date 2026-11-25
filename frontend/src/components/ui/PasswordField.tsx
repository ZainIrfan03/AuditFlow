import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { authContent } from '../../constants/auth';
import { InputField } from './InputField';
import type { InputFieldProps } from './InputField';

export function PasswordField({ label, ...inputProps }: Omit<InputFieldProps, 'type' | 'icon' | 'trailingAction'>) {
  const [isVisible, setIsVisible] = useState(false);

  return <InputField {...inputProps} label={label} type={isVisible ? 'text' : 'password'} icon={LockKeyhole} trailingAction={
    <button className="password-visibility" type="button" aria-label={`${isVisible ? authContent.hidePassword : authContent.showPassword} ${label.toLowerCase()}`} aria-pressed={isVisible} onClick={() => setIsVisible(!isVisible)}>{isVisible ? <EyeOff size={17} /> : <Eye size={17} />}</button>
  } />;
}
