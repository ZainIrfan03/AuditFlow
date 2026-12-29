import { ApiError, apiRequest, setCsrfToken } from '../lib/api-client';
import type { Session } from '../types/api';

function startSession(session: Session) {
  setCsrfToken(session.csrfToken);
  return session;
}

export async function readSession() {
  try {
    return startSession(await apiRequest<Session>('/auth/me'));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export const signIn = async (values: { email: string; password: string }) => startSession(await apiRequest<Session>('/auth/login', 'POST', values));
export const signOut = () => apiRequest<void>('/auth/logout', 'POST');
export const changePassword = (values: { currentPassword: string; newPassword: string }) => apiRequest<void>('/auth/password', 'POST', values);
export const registerWorkspace = (values: { fullName: string; email: string; workspaceName: string; password: string }) => apiRequest<void>('/auth/register', 'POST', values);
export const confirmRegistration = (token: string) => apiRequest<void>('/auth/register/confirm', 'POST', { token });
export const requestPasswordReset = (email: string) => apiRequest<void>('/auth/password-reset', 'POST', { email });
export const resetPassword = (values: { token: string; newPassword: string }) => apiRequest<void>('/auth/password-reset/confirm', 'POST', values);
