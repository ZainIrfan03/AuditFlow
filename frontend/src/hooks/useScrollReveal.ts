import { useEffect, useRef, useState } from 'react';
import { scrollRevealSettings } from '../constants/animation';

export function useScrollReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasRevealed, setHasRevealed] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setHasRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHasRevealed(true);
        observer.disconnect();
      }
    }, { threshold: scrollRevealSettings.threshold });

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return { sectionRef, hasRevealed };
}
