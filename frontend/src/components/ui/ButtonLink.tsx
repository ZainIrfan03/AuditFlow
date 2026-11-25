import type { ReactNode } from 'react';

interface ButtonLinkProps { href: string; children: ReactNode; variant?: 'primary' | 'secondary' | 'light' | 'ghost'; className?: string }

export function ButtonLink({ href, children, variant = 'primary', className = '' }: ButtonLinkProps) {
  return <a className={`button button--${variant} ${className}`} href={href}>{children}</a>;
}
