import { PublicLayout } from '../../components/layout/PublicLayout';
import { pageTitles } from '../../constants/routes';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ContactSection } from './components/ContactSection';

export function ContactPage() {
  useDocumentTitle(pageTitles.contact);
  return (
    <PublicLayout>
      <ContactSection />
    </PublicLayout>
  );
}
