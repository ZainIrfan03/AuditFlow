import { useEffect, useRef } from 'react';
import { ArrowLeft, Check, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { demoJourneyContent, demoJourneyRecords, demoJourneySteps } from '../../constants/demo-journey';
import { dashboardRoute } from '../../constants/routes';
import { useWorkspacePreview } from '../../contexts/WorkspacePreviewContext';
import { DemoJourneyStage } from './components/DemoJourneyStage';
import type { DemoJourneyRecords } from './components/DemoJourneyStage';
import { useDemoJourneyPlayback } from './hooks/useDemoJourneyPlayback';
import './styles/demo-journey.css';

function DemoJourneyPlayer({ records }: { records: DemoJourneyRecords }) {
  const { leadFormConfiguration, workspaceSettings } = useWorkspacePreview();
  const { stepIndex, isPlaying, isComplete, setPlaying, selectStep, replay } = useDemoJourneyPlayback();
  const step = demoJourneySteps[stepIndex];

  return (
    <div className="demo-journey-player">
      <aside className="demo-journey-track">
        <div className="demo-track-heading">
          <h2>{records.lead.businessName}</h2>
          <p>{demoJourneyContent.stepPosition(stepIndex + 1, demoJourneySteps.length)}</p>
        </div>
        <ol className="demo-journey-steps" aria-label={demoJourneyContent.stepList}>
          {demoJourneySteps.map(({ id, label, icon: StepIcon }, index) => (
            <li key={id}>
              <button type="button" aria-current={index === stepIndex ? 'step' : undefined} aria-controls="demo-journey-stage"
                onClick={() => selectStep(index)} className={index < stepIndex ? 'is-completed' : undefined}>
                <span>{index < stepIndex ? <Check size={17} aria-hidden="true" /> : <StepIcon size={17} aria-hidden="true" />}</span>
                {label}
              </button>
            </li>
          ))}
        </ol>
        <div className="demo-playback">
          <p role="status"><span aria-hidden="true" />{isComplete ? demoJourneyContent.complete : isPlaying ? demoJourneyContent.playing : demoJourneyContent.paused}</p>
          <div className="demo-playback-controls" role="group" aria-label={demoJourneyContent.controls}>
            <button type="button" onClick={() => setPlaying(!isPlaying)} disabled={isComplete}>
              {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              {isPlaying ? demoJourneyContent.pause : demoJourneyContent.resume}
            </button>
            <button type="button" onClick={replay}><RotateCcw size={15} aria-hidden="true" />{demoJourneyContent.replay}</button>
          </div>
        </div>
      </aside>

      <section id="demo-journey-stage" className="demo-journey-stage"
        onFocusCapture={() => setPlaying(false)} onPointerDownCapture={() => setPlaying(false)}
        aria-label={step.label}>
        <DemoJourneyStage key={step.id} step={step} records={records} branding={leadFormConfiguration} timeZone={workspaceSettings.timeZone} />
      </section>
    </div>
  );
}

export function DemoJourneyPage() {
  const { lead, audit, appointment } = demoJourneyRecords;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <WorkspaceLayout pageTitle={demoJourneyContent.pageTitle} hideSearch searchQuery="" onSearchChange={() => {}}>
      <div className="demo-journey-page">
        <Link className="demo-record-link demo-back" to={dashboardRoute}><ArrowLeft size={16} aria-hidden="true" />{demoJourneyContent.back}</Link>
        <header className="demo-journey-heading">
          <h1 ref={headingRef} tabIndex={-1}>{demoJourneyContent.title}</h1>
          <span><Info size={15} aria-hidden="true" />{demoJourneyContent.demo}</span>
        </header>
        {lead && audit && appointment
          ? <DemoJourneyPlayer records={{ lead, audit, appointment }} />
          : <p role="status">{demoJourneyContent.unavailable}</p>}
        <p className="demo-journey-note">{demoJourneyContent.demoNote}</p>
      </div>
    </WorkspaceLayout>
  );
}
