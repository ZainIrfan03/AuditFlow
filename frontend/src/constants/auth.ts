import { Building2, CalendarDays, FileCheck2, ListFilter, Mail, ScanLine, UserRound } from 'lucide-react';

export const authContent = {
  backHome: 'Back to home',
  footer: 'A clearer path from inquiry to conversation.',
  sidebarEyebrow: 'BUILT AROUND YOUR AGENCY',
  sidebarTitle: 'From new leads to your next client.',
  sidebarDescription: 'Capture opportunities, uncover useful insights, and keep every client conversation moving in one workspace.',
  workflowLabel: 'A simpler, connected workflow',
  privacyTitle: 'A workspace of your own',
  privacyDescription: 'Designed to keep your leads, reports, and appointments organized in one private place.',
  title: 'Create your workspace',
  description: 'A few details, and a clearer way to work.',
  accountTypeLabel: 'How do you work?',
  submitLabel: 'Create Workspace',
  submittingLabel: 'Checking your details...',
  signInPrompt: 'Already have an account?',
  signInLabel: 'Sign In',
  previewNote: 'Frontend preview. Account registration will be available when authentication is connected.',
  validMessage: 'Your details passed validation. Registration is not connected yet, so no account has been created and your password has not been sent or saved.',
  errorSummary: 'Please check the highlighted fields before continuing.',
  showPassword: 'Show',
  hidePassword: 'Hide',
  passwordHint: 'Use at least 12 characters. A unique passphrase works well.',
  passwordLengthLabel: 'Password length',
  passwordLengthStates: ['Not entered', 'Too short', 'Good length', 'Long passphrase'],
  passwordLabel: 'Password',
  confirmPasswordLabel: 'Confirm password',
  passwordPlaceholder: 'Create a unique password',
  confirmPasswordPlaceholder: 'Re-enter your password',
};

export const accountTypes = [
  { value: 'agency', label: 'Agency', description: 'For your agency or consultancy', icon: Building2 },
  { value: 'freelancer', label: 'Freelancer', description: 'For your independent practice', icon: UserRound },
] as const;

export const registrationFields = [
  { name: 'fullName', label: 'Full name', placeholder: 'Alex Morgan', autoComplete: 'name', icon: UserRound, maxLength: 100 },
  { name: 'email', label: 'Email address', placeholder: 'alex@agency.com', autoComplete: 'email', icon: Mail, type: 'email', maxLength: 254 },
  { name: 'workspaceName', label: 'Workspace name', placeholder: 'Your agency or business name', autoComplete: 'organization', icon: Building2, fullWidth: true, maxLength: 100 },
] as const;

export const authWorkflowSteps = [
  { title: 'Capture', description: 'Bring new inquiries into one place', icon: ListFilter },
  { title: 'Audit', description: 'Find opportunities backed by evidence', icon: ScanLine },
  { title: 'Report', description: 'Present clear insights in your brand', icon: FileCheck2 },
  { title: 'Connect', description: 'Move toward a booked consultation', icon: CalendarDays },
];

export const registrationRules = { minimumPasswordLength: 12, maximumPasswordLength: 128, goodPasswordLength: 16, longPasswordLength: 20, maximumNameLength: 100 };
export const registrationMessages = {
  fullName: 'Enter your full name.',
  email: 'Enter a valid email address.',
  workspaceName: 'Enter a workspace name.',
  nameTooLong: 'Use no more than 100 characters.',
  emailTooLong: 'Use no more than 254 characters.',
  passwordTooShort: 'Use at least 12 characters for your password.',
  passwordTooLong: 'Use no more than 128 characters.',
  passwordOnlySpaces: 'Your password cannot contain only spaces.',
  confirmPassword: 'Please confirm your password.',
  passwordMismatch: 'Your passwords do not match.',
};

export const initialRegistrationValues = { accountType: 'agency' as const, fullName: '', email: '', workspaceName: '', password: '', confirmPassword: '' };
