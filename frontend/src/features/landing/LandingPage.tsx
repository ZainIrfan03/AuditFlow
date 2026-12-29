import { PublicLayout } from '../../components/layout/PublicLayout';
import { pageTitles } from '../../constants/routes';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HeroSection } from './components/HeroSection';
import { ProductSection } from './components/ProductSection';
import { AuditToolsSection } from './components/AuditToolsSection';
import { ReportsSection } from './components/ReportsSection';
import { CallToActionSection } from './components/CallToActionSection';

export function LandingPage() {
  useDocumentTitle(pageTitles.home);
  return <PublicLayout><HeroSection /><ProductSection /><AuditToolsSection /><ReportsSection /><CallToActionSection /></PublicLayout>;
}
