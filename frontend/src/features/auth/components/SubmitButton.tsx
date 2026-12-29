import { LoaderCircle } from 'lucide-react';

export function SubmitButton({ label, pendingLabel, isPending }: { label: string; pendingLabel: string; isPending: boolean }) {
  return (
    <button className="button button--primary registration-submit" type="submit" disabled={isPending}>
      {isPending && <LoaderCircle size={16} className="registration-spinner" aria-hidden="true" />}{isPending ? pendingLabel : label}
    </button>
  );
}
