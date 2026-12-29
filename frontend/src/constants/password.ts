import { KeyRound } from 'lucide-react';

export const passwordSection = {
  id: 'password', title: 'Password', description: 'Change the password you use to sign in.', icon: KeyRound,
} as const;

export const passwordContent = {
  current: 'Current password',
  new: 'New password',
  confirm: 'Confirm new password',
  submit: 'Check new password',
  previewNote: 'Demo workspace. This form only checks your entries.',
  validMessage: 'Your entries passed validation. The demo has no account, so nothing was changed, sent, or saved.',
  currentRequired: 'Enter your current password.',
  confirmRequired: 'Confirm your new password.',
  samePassword: 'Choose a password that is different from your current one.',
};

export const initialPasswordValues = { currentPassword: '', newPassword: '', confirmPassword: '' };
