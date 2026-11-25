import { BadgeCheck } from 'lucide-react';
import { footerGroups } from '../../constants/landing';
import { BrandLink } from '../ui/BrandLink';

export function SiteFooter() {
  return <footer className="site-footer"><div className="container"><div className="footer-grid"><div className="footer-brand"><BrandLink /><p>Built for agencies that want clearer workflows, faster audits, and more client conversations.</p><span className="footer-badge"><BadgeCheck size={16} /> Built around your agency</span></div>
    {footerGroups.map((footerGroup) => <div key={footerGroup.title}><h3>{footerGroup.title}</h3><ul>{footerGroup.links.map((footerLink) => <li key={footerLink.label}><a href={footerLink.href}>{footerLink.label}</a></li>)}</ul></div>)}
    </div><div className="footer-bottom"><span>© {new Date().getFullYear()} AuditFlow. All rights reserved.</span><span>Agency-focused. Evidence-led.</span></div></div></footer>;
}
