import { ShieldCheck } from 'lucide-react';
import { authContent, authWorkflowSteps } from '../../../constants/auth';

export function AuthStory() {
  return (
    <aside className="auth-story">
      <div><span className="auth-story-eyebrow">{authContent.sidebarEyebrow}</span><h2>{authContent.sidebarTitle}</h2><p>{authContent.sidebarDescription}</p></div>
      <div className="auth-story-workflow"><span>{authContent.workflowLabel}</span><ol>{authWorkflowSteps.map(({ title, description, icon: Icon }) => <li key={title}><span className="auth-workflow-icon"><Icon size={18} aria-hidden="true" /></span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol></div>
      <div className="auth-story-privacy"><ShieldCheck size={20} aria-hidden="true" /><div><h3>{authContent.privacyTitle}</h3><p>{authContent.privacyDescription}</p></div></div>
    </aside>
  );
}
