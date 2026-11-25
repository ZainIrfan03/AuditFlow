export const signInContent = {
  eyebrow: 'YOUR WORKSPACE',
  title: 'Welcome back.',
  description: 'Pick up where you left off. Your leads, insights, and next conversations are waiting.',
  demoLabel: 'Explore the product',
  emailLabel: 'Email address',
  emailPlaceholder: 'you@agency.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  forgotPasswordLabel: 'Forgot password?',
  rememberLabel: 'Keep me signed in',
  submitLabel: 'Sign In to Workspace',
  submittingLabel: 'Checking your details...',
  createPrompt: 'New to AuditFlow?',
  createLabel: 'Create a workspace',
  previewNote: 'Frontend preview. Sign-in and session preferences will be available when authentication is connected.',
  validMessage: 'Your details passed validation. Sign-in is not connected yet. No session was created and your password has not been sent or saved.',
  errorSummary: 'Please check your email and password.',
};

export const passwordRecoveryContent = {
  eyebrow: 'ACCOUNT RECOVERY',
  title: 'Forgot your password?',
  description: 'Enter the email address you use for AuditFlow. Once connected, we’ll help you reset your password.',
  submitLabel: 'Request Reset Link',
  submittingLabel: 'Checking your email...',
  backLabel: 'Back to sign in',
  validMessage: 'Your email passed validation. Password recovery is not connected yet, so no reset email has been sent.',
  previewNote: 'Frontend preview. Password reset email delivery is not connected yet.',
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
