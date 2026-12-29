import { Link2 } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { leadFormSetupContent } from '../../../constants/lead-form';

export function FormDistribution() {
  return (
    <section className="setup-publishing" aria-labelledby="setup-publishing-title">
      <Link2 size={21} aria-hidden="true" />
      <div><h2 id="setup-publishing-title">{leadFormSetupContent.distributionTitle}</h2><p>{leadFormSetupContent.distributionDescription}</p></div>
      <StatusBadge>{leadFormSetupContent.notPublished}</StatusBadge>
    </section>
  );
}
