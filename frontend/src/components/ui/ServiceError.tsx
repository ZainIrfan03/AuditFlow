import { apiMessages } from '../../constants/api';
import { getErrorMessage } from '../../lib/api-client';
import { BrandLink } from './BrandLink';

export function ServiceError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <main className="pending-page">
      <BrandLink />
      <h1>{apiMessages.loadError}</h1>
      <p role="alert">{getErrorMessage(error)}</p>
      <button className="button button--primary" type="button" onClick={onRetry}>{apiMessages.retry}</button>
    </main>
  );
}
