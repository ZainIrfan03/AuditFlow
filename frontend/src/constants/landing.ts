import { MapPin, Puzzle, TerminalSquare, Zap } from 'lucide-react';
import { demoJourneyRoute } from './routes';

export const navigationItems = [
  { label: 'Product', href: '/#product' }, { label: 'Audit Modules', href: '/#audit-tools' },
  { label: 'Reports', href: '/#reports' }, { label: 'Contact', href: '/contact' },
];
export const auditModules = [
  { title: 'Technical SEO Engine', icon: TerminalSquare, number: '01', description: 'Inspect publicly accessible pages for technical issues, with a bounded crawl and clear evidence behind every finding.', checks: ['Robots.txt & sitemap availability', 'Titles, headings & canonical tags', 'Internal links & structured data'], footer: 'Clear findings from the pages inspected' },
  { title: 'Local SEO Engine', icon: MapPin, number: '02', description: 'Review available public business information and confidently match the right Google listing to your prospect.', checks: ['Public Google business listing match', 'Available contact & location details', 'Public ratings & review counts'], footer: 'Public data with transparent match confidence' },
  { title: 'Website Optimization', icon: Zap, number: '03', description: 'Combine PageSpeed insights with practical website checks to uncover performance and usability opportunities.', checks: ['Available Lighthouse & Web Vitals data', 'Mobile viewport & loading signals', 'Contact visibility & calls to action'], footer: 'Measured signals. Actionable recommendations.' },
];
export const footerGroups = [
  { title: 'Product', links: [{ label: 'Product Tour', href: '/#product' }, { label: 'Audit Modules', href: '/#audit-tools' }, { label: 'Branded Reports', href: '/#reports' }] },
  { title: 'Preview', links: [{ label: 'Demo Journey', href: demoJourneyRoute }] },
  { title: 'Get Started', links: [{ label: 'Create Workspace', href: '/register' }, { label: 'Sign In', href: '/login' }, { label: 'Contact', href: '/contact' }] },
];
export const demoReport = { agency: 'Vanguard Growth Partners', business: 'Meridian Health Group', criticalIssues: 3, recommendations: 5 };
export const callToActionBenefits = ['One connected workflow', 'Your agency branding', 'Clear next steps'];
export const extensibilityContent = { icon: Puzzle, title: 'Designed for Extensibility', description: 'Three focused audit areas today, with an architecture designed to support broader agency workflows as your services expand.' };
