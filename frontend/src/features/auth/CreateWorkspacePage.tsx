import { AuthLayout } from '../../components/layout/AuthLayout';
import { pageTitles } from '../../constants/routes';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AuthStory } from './components/AuthStory';
import { RegistrationForm } from './components/RegistrationForm';
import './styles/auth.css';

export function CreateWorkspacePage() {
  useDocumentTitle(pageTitles.register);
  return <AuthLayout><div className="auth-card"><AuthStory /><RegistrationForm /></div></AuthLayout>;
}
