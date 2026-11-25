import { useEffect, useRef, useState } from 'react';
import { productContent, productTourTiming } from '../../../constants/product';

export function useProductTour() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMotionReduced, setIsMotionReduced] = useState(true);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setIsMotionReduced(motionPreference.matches);
    updateMotionPreference();
    motionPreference.addEventListener('change', updateMotionPreference);

    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.intersectionRatio >= productTourTiming.visibilityThreshold), { threshold: productTourTiming.visibilityThreshold });
    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      motionPreference.removeEventListener('change', updateMotionPreference);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isVisible || isMotionReduced || hasInteracted || activeStepIndex === productContent.steps.length - 1) return;
    const timerId = window.setTimeout(() => setActiveStepIndex((previousIndex) => previousIndex + 1), productTourTiming.intervalMs);
    return () => window.clearTimeout(timerId);
  }, [activeStepIndex, hasInteracted, isVisible, isMotionReduced]);

  function selectStep(stepIndex: number) {
    setHasInteracted(true);
    setActiveStepIndex(stepIndex);
  }

  return { sectionRef, activeStepIndex, selectStep };
}
