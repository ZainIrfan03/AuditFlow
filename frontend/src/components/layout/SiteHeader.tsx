import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navigationItems } from '../../constants/landing';
import { headerContent } from '../../constants/header';
import { ButtonLink } from '../ui/ButtonLink';
import { BrandLink } from '../ui/BrandLink';
import '../../styles/header.css';

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <BrandLink />
        <button
          className="menu-toggle"
          aria-label={isMenuOpen ? headerContent.closeMenuLabel : headerContent.openMenuLabel}
          aria-expanded={isMenuOpen}
          aria-controls="main-navigation"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
        <nav id="main-navigation" aria-label={headerContent.navigationLabel} className={`main-navigation ${isMenuOpen ? 'is-open' : ''}`}>
          <div className="header-links">
            {navigationItems.map((navigationItem) => (
              <a key={navigationItem.href} href={navigationItem.href} onClick={() => setIsMenuOpen(false)}>{navigationItem.label}</a>
            ))}
          </div>
          <div className="header-actions">
            <a className="sign-in" href="/login">{headerContent.signInLabel}</a>
            <ButtonLink href="/register">{headerContent.createWorkspaceLabel}</ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
