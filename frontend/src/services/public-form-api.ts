import { apiRequest } from '../lib/api-client';
import type { PublicForm } from '../types/api';

export const readPublicForm = (formId: string) => apiRequest<PublicForm>(`/public/forms/${encodeURIComponent(formId)}`);
export const submitPublicForm = (formId: string, values: object) => apiRequest<void>(`/public/forms/${encodeURIComponent(formId)}/submissions`, 'POST', values);
