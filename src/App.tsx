import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { describeCancelStep } from './meta/steps';
import { useEmbeddedSignup, type FlowNotice, type Phase, type SignupResult } from './meta/useEmbeddedSignup';
import { railModeFromPhase } from './preview/livePreview';
import { StoryStage } from './preview/StoryStage';
import { useConnectionStory } from './preview/useConnectionStory';
import { ConnectionRail, WhatsAppPreview } from './preview/WhatsAppStage';

function ledeFor(phase: Phase): string {
  if (phase === 'success') {
    return 'NexaPay ya puede atender por el WhatsApp de tu empresa, con su marca. El número sigue siendo tuyo.';
  }
  if (phase === 'preview') {
    return 'El registro terminó. Esta pantalla todavía no envía los datos al servidor de fluXOne.';
  }
  return 'NexaPay, el asistente de WhatsApp de fluXOne, conecta el número y la marca de tu empresa.';
}

function titleFor(phase: Phase): ReactNode {
  if (phase === 'success') {
    return (
      <>
        Tu número quedó <span className="accent">conectado</span>
      </>
    );
  }
  if (phase === 'preview') {
    return (
      <>
        Meta confirmó <span className="accent">la sesión</span>
      </>
    );
  }
  return (
    <>
      Conecta el WhatsApp de tu empresa <span className="accent">con NexaPay</span>
    </>
  );
}

function buttonLabel(phase: Phase): string {
  if (phase === 'preparing' || phase === 'awaiting_meta') return 'Esperando a Meta…';
  if (phase === 'submitting') return 'Guardando…';
  return 'Conectar mi WhatsApp con Meta';
}

export function App() {
  const fieldId = useId();
  const hintId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [companyName, setCompanyName] = useState('');
  const [nameFocused, setNameFocused] = useState(false);
  const { phase, sdkStatus, result, notice, launch, reset } = useEmbeddedSignup();
  const terminal = phase === 'success' || phase === 'preview';
  const busy = phase === 'preparing' || phase === 'awaiting_meta' || phase === 'submitting';
  const railMode = railModeFromPhase(phase);
  const story = useConnectionStory(phase, companyName, nameFocused);

  useEffect(() => {
    if (phase === 'success') document.title = 'Número conectado · NexaPay';
    else if (phase === 'preview') document.title = 'Sesión confirmada · NexaPay';
    else document.title = 'Conectar WhatsApp con NexaPay';
  }, [phase]);

  useEffect(() => {
    if (terminal) titleRef.current?.focus();
  }, [terminal]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    launch(companyName);
  };

  return (
    <div className="page">
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <main className="stage">
        <section className="work">
          <div className="work-inner" id="contenido">
            <div className="lockup">
              <img className="logo-nexa" src="/brand/nexapay-logo-negro-oficial.png" alt="NexaPay" />
              <span className="lockup-rule" aria-hidden="true" />
              <span className="lockup-por">por</span>
              <img className="logo-flux" src="/brand/fluxone-logo-negro-oficial.png" alt="fluXOne" />
            </div>
            <p className="badge">Registro oficial de Meta · ~3 min</p>
            <h1 ref={titleRef} tabIndex={-1}>
              {titleFor(phase)}
            </h1>
            <p className="lede">{ledeFor(phase)}</p>

            <div aria-live="polite">
              {terminal && result ? (
                <Outcome phase={phase} result={result} onReset={reset} />
              ) : (
                <form onSubmit={onSubmit}>
                  <div className="field">
                    <div className="label-row">
                      <label htmlFor={fieldId}>Nombre de la empresa</label>
                      <span className="optional">Opcional</span>
                    </div>
                    <input
                      id={fieldId}
                      name="company"
                      type="text"
                      autoComplete="organization"
                      maxLength={120}
                      placeholder="Andes Logística"
                      value={companyName}
                      aria-describedby={hintId}
                      disabled={busy}
                      onFocus={() => {
                        setNameFocused(true);
                        story.holdPhone();
                      }}
                      onBlur={() => setNameFocused(false)}
                      onChange={(event) => {
                        setCompanyName(event.target.value);
                        story.holdPhone();
                      }}
                    />
                    <p className="hint" id={hintId}>
                      Escribe tu empresa para previsualizar tu cuenta en WhatsApp.
                    </p>
                  </div>
                  <WhatsAppPreview companyName={companyName} compact />
                  <div className="actions">
                    <button className="primary" type="submit" disabled={busy} aria-busy={busy}>
                      <span>{buttonLabel(phase)}</span>
                      <span className="arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </div>
                  <ul className="prereq">
                    <li>
                      <PortfolioIcon />
                      Admin del portafolio Meta
                    </li>
                    <li>
                      <PhoneIcon />
                      Número libre para SMS o llamada
                    </li>
                  </ul>
                  {sdkStatus === 'error' && phase === 'ready' ? (
                    <p className="note">
                      No se pudo preparar el registro de Meta. Puedes intentar de nuevo. Si el aviso sigue, revisa que
                      facebook.com no esté bloqueado.
                    </p>
                  ) : null}
                  <Feedback phase={phase} notice={notice} result={result} />
                  <ConnectionRail
                    stage={story.stage}
                    mode={railMode}
                    duration={story.duration}
                    playId={story.playId}
                    held={story.held}
                    onSelect={story.select}
                    className="rail-mobile"
                  />
                </form>
              )}
            </div>
          </div>
          <footer className="footer">
            <nav aria-label="Legal">
              <a href="https://www.fluxone.com.co/co/privacidad" target="_blank" rel="noopener noreferrer">
                Política de privacidad
              </a>
              <a href="https://www.fluxone.com.co/co/terminos" target="_blank" rel="noopener noreferrer">
                Términos y condiciones
              </a>
            </nav>
            <p className="copyright">© {new Date().getFullYear()} fluXOne</p>
          </footer>
        </section>

        <aside className="showcase">
          <img className="prism" src="/brand/salexone-form-render3d-1024x641.png" alt="" />
          <p className="trust">Proveedor tecnológico oficial · API WhatsApp</p>
          <div className="showcase-stack">
            <StoryStage
              stage={story.stage}
              phase={phase}
              companyName={companyName}
              duration={story.duration}
              playId={story.playId}
              held={story.held}
              onSelect={story.select}
            />
          </div>
        </aside>
      </main>
    </div>
  );
}

function PortfolioIcon() {
  return (
    <svg className="prereq-icon" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2.2" y="4.2" width="11.6" height="9" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6 4.2V3.3A1.3 1.3 0 0 1 7.3 2h1.4A1.3 1.3 0 0 1 10 3.3v.9" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="prereq-icon" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="4.4" y="1.6" width="7.2" height="12.8" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7 12.2h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function Feedback({
  phase,
  notice,
  result,
}: {
  phase: Phase;
  notice: FlowNotice | null;
  result: SignupResult | null;
}) {
  if (phase === 'ready' || phase === 'success' || phase === 'preview') return null;

  const waiting = phase === 'preparing' || phase === 'awaiting_meta' || phase === 'submitting';
  const isError = phase === 'error' || phase === 'sdk_error' || phase === 'submit_error' || phase === 'popup_blocked';
  const copy = feedbackCopy(phase, notice);
  const stepLabel = describeCancelStep(notice?.step ?? null);
  const showFacts = result && (phase === 'submit_error' || phase === 'finished_without_code');

  return (
    <div className={isError ? 'feedback error' : 'feedback'}>
      <h2>{copy.title}</h2>
      <p>{copy.body}</p>
      {phase === 'cancelled' && stepLabel ? <p>Quedaste en: {stepLabel}.</p> : null}
      {phase === 'submit_error' ? (
        <p>La sesión de Meta sí terminó. Vuelve a conectar para generar un código nuevo.</p>
      ) : null}
      {notice?.httpStatus ? <p className="reference">Respuesta del servidor: {notice.httpStatus}</p> : null}
      <Reference notice={notice} />
      {waiting ? (
        <div className="meter" aria-hidden="true">
          <span />
        </div>
      ) : null}
      {showFacts ? <Facts result={result} showCode={false} /> : null}
    </div>
  );
}

function feedbackCopy(phase: Phase, notice: FlowNotice | null): { title: string; body: string } {
  switch (phase) {
    case 'preparing':
      return {
        title: 'Preparando la ventana de Meta',
        body: 'Cargando el registro oficial. En un momento se abre la ventana.',
      };
    case 'awaiting_meta':
      return {
        title: 'Ventana de Meta abierta',
        body: 'Completa el registro allí. Esta página se actualiza al terminar. No cierres esta pestaña.',
      };
    case 'submitting':
      return {
        title: 'Guardando la conexión',
        body: 'Enviando la sesión a fluXOne. Espera un momento.',
      };
    case 'cancelled':
      return {
        title: 'Conexión no completada',
        body: 'Cerraste la ventana de Meta antes de terminar. No se hizo ningún cambio sobre tu número.',
      };
    case 'popup_blocked':
      return {
        title: 'El navegador bloqueó la ventana',
        body: 'Permite las ventanas emergentes de este sitio y haz clic de nuevo en el botón. El registro de Meta se abre en su propia ventana.',
      };
    case 'sdk_error':
      return {
        title: 'No cargó el servicio de Meta',
        body:
          notice?.message ??
          'No se pudo abrir el registro. Revisa tu conexión y vuelve a intentarlo. Si estás en una red de empresa, confirma que facebook.com esté permitido.',
      };
    case 'submit_error':
      return {
        title: 'No se guardó la conexión',
        body: notice?.message ?? 'El servidor de fluXOne no pudo guardar la conexión.',
      };
    case 'finished_without_code':
      return {
        title: 'Falta confirmar en Meta',
        body:
          notice?.message ??
          'Meta registró la cuenta, pero no entregó el código de autorización. En la última pantalla hay que hacer clic en Finalizar.',
      };
    case 'error':
      return {
        title: 'Meta no pudo completar el registro',
        body: notice?.message ?? 'Revisa que tu usuario sea administrador del portafolio e inténtalo de nuevo.',
      };
    default:
      return { title: '', body: '' };
  }
}

function Reference({ notice }: { notice: FlowNotice | null }) {
  if (!notice) return null;
  const parts = [notice.step, notice.errorCode, notice.sessionId].filter((part): part is string => Boolean(part));
  if (parts.length === 0) return null;
  if (notice.step && !notice.errorCode && !notice.sessionId) {
    return <p className="reference">Referencia: {notice.step}</p>;
  }
  const support = [notice.errorCode, notice.sessionId].filter(Boolean).join(' · ');
  return support ? <p className="reference">Referencia: {support}</p> : null;
}

function Outcome({
  phase,
  result,
  onReset,
}: {
  phase: Phase;
  result: SignupResult;
  onReset: () => void;
}) {
  return (
    <div className="outcome">
      <Facts result={result} showCode={phase === 'preview'} />
      <p className="note">
        {phase === 'preview'
          ? 'Cuando se configure la URL de registro, estos mismos datos se enviarán solos al servidor de fluXOne. El código temporal queda oculto.'
          : result.phoneNumberId
            ? 'El servidor de fluXOne ya recibió la conexión.'
            : 'La cuenta quedó guardada. En esta sesión no llegó un número. Puedes repetir el proceso para asociarlo.'}
      </p>
      <button className="secondary" type="button" onClick={onReset}>
        <span aria-hidden="true">←</span>
        Conectar otro número
      </button>
    </div>
  );
}

function Facts({ result, showCode }: { result: SignupResult; showCode: boolean }) {
  return (
    <dl className="facts">
      <Fact label="Cuenta de WhatsApp" status={result.wabaId ? 'Recibida' : 'No informada'} value={result.wabaId} />
      <Fact
        label="Número"
        status={result.phoneNumberId ? 'Recibido' : 'Pendiente'}
        value={result.phoneNumberId ?? 'Aún no asociado'}
        pending={!result.phoneNumberId}
        mono={Boolean(result.phoneNumberId)}
      />
      <Fact
        label="Portafolio"
        status={result.businessId ? 'Recibido' : 'No informado'}
        value={result.businessId}
        pending={!result.businessId}
      />
      {result.companyName ? (
        <Fact label="Empresa" status="Indicada en esta página" value={result.companyName} mono={false} />
      ) : null}
      {showCode ? <Fact label="Código temporal" status="Recibido" value="••••••••••••" mono pending={false} /> : null}
    </dl>
  );
}

function Fact({
  label,
  status,
  value,
  pending = false,
  mono = true,
}: {
  label: string;
  status: string;
  value: string | null;
  pending?: boolean;
  mono?: boolean;
}) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span className={pending ? 'state pending' : 'state'}>{status}</span>
        {value ? (
          <span className={mono ? 'id' : 'value'} translate={mono ? 'no' : undefined}>
            {value}
          </span>
        ) : null}
      </dd>
    </div>
  );
}
