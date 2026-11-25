import { AuthLayout } from '../../components/layout/AuthLayout';
import { AuthStory } from './components/AuthStory';
import { RegistrationForm } from './components/RegistrationForm';
import './styles/auth.css';

export function CreateWorkspacePage() {
  return <AuthLayout><div className="auth-card"><AuthStory /><RegistrationForm /></div></AuthLayout>;
}
