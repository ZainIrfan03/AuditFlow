import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { dashboardRoute, pageTitles } from '../../constants/routes';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AuthStory } from './components/AuthStory';
import { SignInForm } from './components/SignInForm';
import { PasswordRecoveryForm } from './components/PasswordRecoveryForm';
import { useSession } from './hooks/useSession';
import './styles/auth.css';
import './styles/sign-in.css';

export function SignInPage() {
  const { data: session } = useSession();
  const { state } = useLocation();
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useDocumentTitle(isPasswordRecovery ? pageTitles.recovery : pageTitles.signIn);
  if (session) return <Navigate to={typeof state?.from === 'string' ? state.from : dashboardRoute} replace />;
  return <AuthLayout><div className="auth-card auth-card--sign-in"><AuthStory />{isPasswordRecovery ? <PasswordRecoveryForm onBackToSignIn={() => setIsPasswordRecovery(false)} /> : <SignInForm onForgotPassword={() => setIsPasswordRecovery(true)} />}</div></AuthLayout>;
}
