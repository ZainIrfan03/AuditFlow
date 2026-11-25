import { CalendarDays, Gauge, ListFilter, LogIn, MailCheck, MapPin, Monitor, Puzzle, ScanLine, TerminalSquare, Zap } from 'lucide-react';

export const navigationItems = [
  { label: 'Product', href: '/#product' }, { label: 'Features', href: '/#features' },
  { label: 'How It Works', href: '/#how-it-works' }, { label: 'Reports', href: '/#reports' }, { label: 'Contact', href: '/contact' },
];
export const pipelineItems = [
  { label: 'Capture Leads', icon: ListFilter }, { label: 'Automate Audits', icon: Gauge },
  { label: 'Deliver Reports', icon: Monitor }, { label: 'Book Consultations', icon: CalendarDays },
];
export const featureCards = [
  { title: 'Capture Leads', icon: ListFilter, description: 'Capture business details through one branded form, shared as a hosted link or embedded on your site.', detail: 'Explore lead capture', href: '/#how-it-works' },
  { title: 'Run Automated Audits', icon: Gauge, description: 'Check Technical SEO, Local SEO, and Website Optimization in one evidence-based workflow.', detail: 'Explore audit modules', href: '/#audit-tools' },
  { title: 'Generate Branded Reports', icon: Monitor, description: 'Turn verified findings into clear client reports featuring your agency logo and brand color.', detail: 'Explore branded reports', href: '/#reports' },
  { title: 'Book Consultations', icon: CalendarDays, description: 'Let prospects book through Calendly and keep verified appointments connected to your CRM.', detail: 'Explore consultation booking', href: '/#how-it-works' },
];
export const auditModules = [
  { title: 'Technical SEO Engine', icon: TerminalSquare, number: '01', description: 'Inspect publicly accessible pages for technical issues, with a bounded crawl and clear evidence behind every finding.', checks: ['Robots.txt & sitemap availability', 'Titles, headings & canonical tags', 'Internal links & structured data'], footer: 'Clear findings from the pages inspected' },
  { title: 'Local SEO Engine', icon: MapPin, number: '02', description: 'Review available public business information and confidently match the right Google listing to your prospect.', checks: ['Public Google business listing match', 'Available contact & location details', 'Public ratings & review counts'], footer: 'Public data with transparent match confidence' },
  { title: 'Website Optimization', icon: Zap, number: '03', description: 'Combine PageSpeed insights with practical website checks to uncover performance and usability opportunities.', checks: ['Available Lighthouse & Web Vitals data', 'Mobile viewport & loading signals', 'Contact visibility & calls to action'], footer: 'Measured signals. Actionable recommendations.' },
];
export const workflowSteps = [
  { title: 'Capture the Lead', icon: LogIn, description: 'Collect business and contact details through your branded hosted or embedded form.' },
  { title: 'Run the Audit', icon: ScanLine, description: 'Selected modules run in the background and save findings with supporting evidence.' },
  { title: 'Deliver the Report', icon: MailCheck, description: 'Eligible reports are emailed automatically. Partial reports wait for your review.' },
  { title: 'Book a Consultation', icon: CalendarDays, description: 'Prospects book through Calendly. Verified bookings update appointments and the linked CRM lead.' },
];
export const footerGroups = [
  { title: 'Product', links: [{ label: 'Technical SEO', href: '/#audit-tools' }, { label: 'Local SEO', href: '/#audit-tools' }, { label: 'Website Optimization', href: '/#audit-tools' }, { label: 'Branded Reports', href: '/#reports' }] },
  { title: 'Explore', links: [{ label: 'Our Platform', href: '/#product' }, { label: 'Features', href: '/#features' }, { label: 'How It Works', href: '/#how-it-works' }] },
  { title: 'Resources', links: [{ label: 'Audit Modules', href: '/#audit-tools' }, { label: 'Report Preview', href: '/#reports' }, { label: 'Workflow Demo', href: '/#workflow-demo' }] },
  { title: 'Get Started', links: [{ label: 'Create Workspace', href: '/register' }, { label: 'Sign In', href: '/login' }, { label: 'Contact', href: '/contact' }] },
];
export const demoReport = { agency: 'Vanguard Growth Partners', business: 'Meridian Health Group', criticalIssues: 3, recommendations: 5 };
export const callToActionBenefits = ['One connected workflow', 'Your agency branding', 'Clear next steps'];
export const extensibilityContent = { icon: Puzzle, title: 'Designed for Extensibility', description: 'Three focused audit areas today, with an architecture designed to support broader agency workflows as your services expand.' };
