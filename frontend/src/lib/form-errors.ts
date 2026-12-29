import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError, getErrorMessage } from './api-client';

/** Shows server messages next to their fields, or above the form when no field matches. */
export function showApiError<Values extends FieldValues>(error: unknown, setError: UseFormSetError<Values>, fieldNames: readonly Path<Values>[]) {
  const knownFields = error instanceof ApiError ? error.fields.filter(({ field }) => fieldNames.some((name) => name === field)) : [];
  knownFields.forEach(({ field, message }) => setError(field as Path<Values>, { message }));
  if (!knownFields.length) setError('root', { message: getErrorMessage(error) });
}
