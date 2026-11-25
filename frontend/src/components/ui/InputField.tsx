import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import '../../styles/input-field.css';

export interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
  trailingAction?: ReactNode;
  fullWidth?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function InputField({ label, error, hint, icon: Icon, trailingAction, fullWidth = false, id, className = '', ...inputProps }: InputFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;

  return (
    <div className={`input-field ${fullWidth ? 'input-field--wide' : ''}`}>
      <label htmlFor={inputId}>{label}</label>
      <div className={`input-field-control ${error ? 'input-field-control--invalid' : ''}`}>
        {Icon && <Icon className="input-field-icon" size={17} aria-hidden="true" />}
        <input {...inputProps} id={inputId} className={`input-field-element ${className}`} aria-invalid={Boolean(error)} aria-describedby={error || hint ? descriptionId : undefined} />
        {trailingAction}
      </div>
      {(error || hint) && <p className={error ? 'input-field-error' : 'input-field-hint'} id={descriptionId}>{error ?? hint}</p>}
    </div>
  );
}
