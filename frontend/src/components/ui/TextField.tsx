import { useId } from 'react';
import type { ChangeEvent, Ref } from 'react';
import { formLabels } from '../../constants/forms';
import '../../styles/forms.css';

interface TextFieldProps {
  name: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  inputRef?: Ref<HTMLInputElement | HTMLTextAreaElement>;
  placeholder?: string;
  type?: 'text' | 'email';
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  multiline?: boolean;
  fullWidth?: boolean;
  error?: string;
}

export function TextField({ name, label, value, onValueChange, onBlur, inputRef, placeholder, type = 'text', autoComplete, required = false, maxLength, multiline = false, fullWidth = false, error }: TextFieldProps) {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const fieldProps = {
    id: fieldId,
    name,
    value,
    placeholder,
    autoComplete,
    required,
    maxLength,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    className: 'text-field-input',
    onBlur,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onValueChange(event.target.value),
  };

  return (
    <div className={`text-field ${multiline || fullWidth ? 'text-field--wide' : ''}`}>
      <label htmlFor={fieldId}>
        {label}
        <span>{required ? formLabels.required : formLabels.optional}</span>
      </label>
      {multiline ? <textarea {...fieldProps} ref={inputRef as Ref<HTMLTextAreaElement>} rows={5} /> : <input {...fieldProps} ref={inputRef as Ref<HTMLInputElement>} type={type} />}
      {error && <p id={errorId} className="text-field-error">{error}</p>}
    </div>
  );
}
