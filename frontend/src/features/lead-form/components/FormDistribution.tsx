import { Code2, Copy, Link2, LockKeyhole } from 'lucide-react';
import { leadFormSetupContent } from '../../../constants/lead-form';

export function FormDistribution() {
  return (
    <section className="setup-sharing" aria-labelledby="setup-sharing-title">
      <div className="setup-sharing-heading"><h2 id="setup-sharing-title">{leadFormSetupContent.sharingTitle}</h2><p>{leadFormSetupContent.sharingDescription}</p></div>
      <div className="setup-sharing-grid">
        <article><div className="setup-sharing-card-heading"><span><Link2 size={18} aria-hidden="true" /></span><h3>{leadFormSetupContent.hostedLabel}</h3><small>{leadFormSetupContent.notPublished}</small></div><p>{leadFormSetupContent.hostedDescription}</p><div className="setup-sharing-placeholder"><LockKeyhole size={14} aria-hidden="true" /><span>{leadFormSetupContent.hostedPlaceholder}</span></div><button type="button" disabled title={leadFormSetupContent.unavailable}><Copy size={14} />{leadFormSetupContent.copyLink}</button></article>
        <article><div className="setup-sharing-card-heading"><span><Code2 size={18} aria-hidden="true" /></span><h3>{leadFormSetupContent.embedLabel}</h3><small>{leadFormSetupContent.notPublished}</small></div><p>{leadFormSetupContent.embedDescription}</p><div className="setup-sharing-placeholder"><LockKeyhole size={14} aria-hidden="true" /><span>{leadFormSetupContent.embedPlaceholder}</span></div><button type="button" disabled title={leadFormSetupContent.unavailable}><Copy size={14} />{leadFormSetupContent.copyEmbed}</button></article>
      </div>
      <p className="setup-sharing-note"><LockKeyhole size={13} aria-hidden="true" />{leadFormSetupContent.unavailable}</p>
    </section>
  );
}
