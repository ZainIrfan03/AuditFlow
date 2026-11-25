import { useState } from 'react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AuthStory } from './components/AuthStory';
import { SignInForm } from './components/SignInForm';
import { PasswordRecoveryForm } from './components/PasswordRecoveryForm';
import './styles/auth.css';
import './styles/sign-in.css';

export function SignInPage() {
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  return <AuthLayout><div className="auth-card auth-card--sign-in"><AuthStory />{isPasswordRecovery ? <PasswordRecoveryForm onBackToSignIn={() => setIsPasswordRecovery(false)} /> : <SignInForm onForgotPassword={() => setIsPasswordRecovery(true)} />}</div></AuthLayout>;
}
