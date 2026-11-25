import { brandContent } from '../../constants/brand';

export function BrandLink() {
  return (
    <a className="brand" href="/" aria-label={brandContent.homeLabel}>
      {brandContent.prefix}<span className="brand-flow">{brandContent.suffix}</span>
    </a>
  );
}
