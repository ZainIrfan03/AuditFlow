import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { authContent } from '../../../constants/auth';
import { dashboardRoute } from '../../../constants/routes';
import { demoSearch } from '../../../lib/demo-mode';

export function AuthStory() {
  return (
    <aside className="auth-story">
      <div><span className="auth-story-eyebrow">{authContent.sidebarEyebrow}</span><h2>{authContent.sidebarTitle}</h2><p>{authContent.sidebarDescription}</p></div>
      <Link className="auth-story-demo" to={`${dashboardRoute}${demoSearch}`}>{authContent.demoLabel}<ArrowRight size={17} aria-hidden="true" /></Link>
    </aside>
  );
}
