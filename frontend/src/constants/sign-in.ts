export const signInContent = {
  eyebrow: 'YOUR WORKSPACE',
  title: 'Welcome back.',
  description: 'Pick up where you left off. Your leads, insights, and next conversations are waiting.',
  emailLabel: 'Email address',
  emailPlaceholder: 'you@agency.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  forgotPasswordLabel: 'Forgot password?',
  submitLabel: 'Sign In to Workspace',
  submittingLabel: 'Checking your details...',
  createPrompt: 'New to AuditFlow?',
  createLabel: 'Create a workspace',
  errorSummary: 'Please check your email and password.',
};

export const passwordRecoveryContent = {
  eyebrow: 'ACCOUNT RECOVERY',
  title: 'Forgot your password?',
  description: 'Enter the email address you use for AuditFlow and we’ll send you a reset link.',
  submitLabel: 'Request Reset Link',
  submittingLabel: 'Checking your email...',
  backLabel: 'Back to sign in',
  sentMessage: 'If an account uses this email, a reset link is on its way. The link works for 30 minutes.',
};

export const signInValidation = {
  email: 'Enter a valid email address.',
  emailTooLong: 'Use no more than 254 characters.',
  password: 'Enter your password.',
  passwordTooLong: 'Use no more than 128 characters.',
  maximumEmailLength: 254,
  maximumPasswordLength: 128,
};

export const initialSignInValues = { email: '', password: '', rememberMe: false };
export const initialPasswordRecoveryValues = { email: '' };
