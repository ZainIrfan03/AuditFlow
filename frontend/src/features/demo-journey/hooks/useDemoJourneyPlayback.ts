import { useEffect, useState } from 'react';
import { demoJourneyStepDuration, demoJourneySteps } from '../../../constants/demo-journey';

const lastStep = demoJourneySteps.length - 1;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

export function useDemoJourneyPlayback() {
  const [playback, setPlayback] = useState(() => ({
    stepIndex: 0,
    isPlaying: !window.matchMedia(reducedMotionQuery).matches,
  }));
  const { stepIndex, isPlaying } = playback;

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setTimeout(() => {
      setPlayback((current) => {
        if (current !== playback) return current;
        const nextStep = stepIndex + 1;
        return { stepIndex: nextStep, isPlaying: nextStep < lastStep };
      });
    }, demoJourneyStepDuration);

    return () => window.clearTimeout(timer);
  }, [playback, stepIndex, isPlaying]);

  useEffect(() => {
    const motionPreference = window.matchMedia(reducedMotionQuery);
    function handleMotionPreference(event: MediaQueryListEvent) {
      if (event.matches) setPlayback((current) => ({ ...current, isPlaying: false }));
    }
    motionPreference.addEventListener('change', handleMotionPreference);
    return () => motionPreference.removeEventListener('change', handleMotionPreference);
  }, []);

  function setPlaying(shouldPlay: boolean) {
    setPlayback((current) => {
      if (current.stepIndex === lastStep || current.isPlaying === shouldPlay) return current;
      return { ...current, isPlaying: shouldPlay };
    });
  }

  function selectStep(selectedIndex: number) {
    setPlayback({ stepIndex: selectedIndex, isPlaying: false });
  }

  function replay() {
    setPlayback({ stepIndex: 0, isPlaying: true });
  }

  return { stepIndex, isPlaying, isComplete: stepIndex === lastStep, setPlaying, selectStep, replay };
}
