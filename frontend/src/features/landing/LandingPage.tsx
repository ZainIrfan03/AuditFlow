import { PublicLayout } from '../../components/layout/PublicLayout';
import { HeroSection } from './components/HeroSection';
import { ProductSection } from './components/ProductSection';
import { AuditToolsSection } from './components/AuditToolsSection';
import { ReportsSection } from './components/ReportsSection';
import { CallToActionSection } from './components/CallToActionSection';

export function LandingPage() {
  return <PublicLayout><HeroSection /><ProductSection /><AuditToolsSection /><ReportsSection /><CallToActionSection /></PublicLayout>;
}
