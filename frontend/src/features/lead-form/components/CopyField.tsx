import { useId, useState } from 'react';
import { Copy } from 'lucide-react';
import { publishingContent } from '../../../constants/live-workspace';

export function CopyField({ label, value }: { label: string; value: string }) {
  const fieldId = useId();
  const [message, setMessage] = useState('');

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(publishingContent.copied);
    } catch {
      setMessage(publishingContent.copyFailed);
    }
  }

  return (
    <div className="setup-copy-field">
      <label htmlFor={fieldId}>{label}</label>
      <div>
        <input id={fieldId} readOnly value={value} onFocus={(event) => event.target.select()} />
        <button className="button button--secondary" type="button" onClick={copyValue} aria-label={`${publishingContent.copy} ${label.toLowerCase()}`}><Copy size={15} aria-hidden="true" />{publishingContent.copy}</button>
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
