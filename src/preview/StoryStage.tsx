import type { Phase } from '../meta/useEmbeddedSignup';
import { railModeFromPhase, type StoryStage } from './livePreview';
import { ConnectionRail, WhatsAppPreview } from './WhatsAppStage';

export function StoryStage({
  stage,
  phase,
  companyName,
  duration,
  playId,
  held,
  onSelect,
}: {
  stage: StoryStage;
  phase: Phase;
  companyName: string;
  duration: number;
  playId: number;
  held: boolean;
  onSelect: (stage: StoryStage) => void;
}) {
  const mode = railModeFromPhase(phase);

  return (
    <div className="story" data-testid="story-stage" data-stage={stage}>
      <div className="story-frame">
        <section className={stage === 1 ? 'story-scene is-active' : 'story-scene'} aria-hidden={stage !== 1}>
          <div className="link-card">
            <p className="link-kicker">01 Meta</p>
            <h2>Autorización del portafolio</h2>
            <div className="link-row">
              <img src="/brand/nexapay-logo-negro-oficial.png" alt="" />
              <span className="link-line" aria-hidden="true">
                <span />
              </span>
              <span className="meta-mark">Meta</span>
            </div>
            <p>NexaPay se vincula al portafolio comercial de tu empresa.</p>
          </div>
        </section>

        <div className={stage >= 2 ? 'phone-slot is-in' : 'phone-slot'}>
          <div className="phone">
            <div className="phone-screen">
              <div className="island" aria-hidden="true" />
              <div className="phone-status">
                <span>9:41</span>
                <span className="phone-glyphs" aria-hidden="true">
                  <i />
                  <i />
                  <b />
                </span>
              </div>
              <div className="phone-body">
                <div className={stage === 2 ? 'phone-pane is-active' : 'phone-pane'} aria-hidden={stage !== 2}>
                  <div className="verify-screen">
                    <svg key={playId} className="verify-mark" viewBox="0 0 80 80" aria-hidden="true">
                      <circle className="verify-ring" cx="40" cy="40" r="28" />
                      <path className="verify-check" d="M28 41.5 36.5 50 53 32" />
                    </svg>
                    <p className="verify-title">Número verificado</p>
                    <p className="verify-number">+57 310 000 0199</p>
                  </div>
                </div>
                <div
                  className={stage === 3 ? 'phone-pane is-active' : 'phone-pane'}
                  aria-hidden={stage !== 3}
                  data-testid="story-phone"
                  data-active={stage === 3 ? 'true' : 'false'}
                >
                  <WhatsAppPreview companyName={companyName} embedded />
                </div>
              </div>
              <div className="home-bar" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
      <ConnectionRail
        stage={stage}
        mode={mode}
        duration={duration}
        playId={playId}
        held={held}
        onSelect={onSelect}
      />
    </div>
  );
}
