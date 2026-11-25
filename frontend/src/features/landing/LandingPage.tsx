import { PublicLayout } from '../../components/layout/PublicLayout';
import { HeroSection } from './components/HeroSection';
import { ProductSection } from './components/ProductSection';
import { FeaturesSection } from './components/FeaturesSection';
import { AuditToolsSection } from './components/AuditToolsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ReportsSection } from './components/ReportsSection';
import { CallToActionSection } from './components/CallToActionSection';

export function LandingPage() {
  return <PublicLayout><HeroSection /><ProductSection /><FeaturesSection /><AuditToolsSection /><HowItWorksSection /><ReportsSection /><CallToActionSection /></PublicLayout>;
}
