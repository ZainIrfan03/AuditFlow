import { useState } from 'react';
import type { FormEvent } from 'react';
import { contactFields, contactValidation, initialContactValues } from '../../../constants/contact';
import type { ContactErrors, ContactFieldName } from '../../../constants/contact';

export function useContactForm() {
  const [values, setValues] = useState({ ...initialContactValues });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isValidated, setIsValidated] = useState(false);

  function updateField(fieldName: ContactFieldName, fieldValue: string) {
    setValues((previousValues) => ({ ...previousValues, [fieldName]: fieldValue }));
    setErrors((previousErrors) => ({ ...previousErrors, [fieldName]: undefined }));
    setIsValidated(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors: ContactErrors = {};

    for (const field of contactFields) {
      const trimmedValue = values[field.name].trim();
      if (field.required && !trimmedValue) {
        validationErrors[field.name] = contactValidation.required;
      } else if (trimmedValue.length > field.maxLength) {
        validationErrors[field.name] = contactValidation.tooLong;
      } else if (field.name === 'email' && !contactValidation.emailPattern.test(trimmedValue)) {
        validationErrors.email = contactValidation.invalidEmail;
      } else if (field.name === 'message' && trimmedValue.length < contactValidation.minimumMessageLength) {
        validationErrors.message = contactValidation.shortMessage;
      }
    }

    setErrors(validationErrors);
    const firstInvalidField = contactFields.find((field) => validationErrors[field.name]);
    setIsValidated(!firstInvalidField);

    if (firstInvalidField) {
      const inputElement = event.currentTarget.elements.namedItem(firstInvalidField.name);
      if (inputElement instanceof HTMLElement) inputElement.focus();
    }
  }

  return { values, errors, isValidated, updateField, handleSubmit };
}
