import type { ReactNode } from 'react';
import { BrandLink } from '../ui/BrandLink';
import { authContent } from '../../constants/auth';

export function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="auth-page"><header className="auth-header"><BrandLink /><a href="/">{authContent.backHome}</a></header><main className="auth-main" id="main-content">{children}</main><footer className="auth-footer"><span>© {new Date().getFullYear()} AuditFlow</span><span>{authContent.footer}</span></footer></div>;
}
