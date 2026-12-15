import {
  companyInitials,
  displayCompanyName,
  storyRailStates,
  type RailMode,
  type StoryStage,
} from './livePreview';

const RAIL = [
  { id: '01', label: 'Meta' },
  { id: '02', label: 'Tu número' },
  { id: '03', label: 'NexaPay activo' },
] as const;

export function WhatsAppPreview({
  companyName,
  compact = false,
  embedded = false,
}: {
  companyName: string;
  compact?: boolean;
  embedded?: boolean;
}) {
  const name = displayCompanyName(companyName);
  const initials = companyInitials(companyName);
  const thread = (
    <>
      <PreviewHeader name={name} initials={initials} />
      <div className="wa-thread">
        <p className="bubble in">Hola, ¿me compartes el enlace para pagar la factura #1042?</p>
        <div className="bubble out">
          <p className="bubble-from" data-testid="wa-company">
            {name}
          </p>
          <p>¡Hola! Aquí tienes tu cobro listo con NexaPay:</p>
          <div className="pay-card">
            <p className="pay-kicker">Factura #1042</p>
            <p className="pay-amount">$ 4.850.000 COP</p>
            <span className="pay-badge">Conciliación automática · fluXOne</span>
            <span className="pay-cta">Pagar ahora</span>
          </div>
        </div>
        <p className="wa-status">✓ Pago confirmado y conciliado · fluXOne</p>
      </div>
    </>
  );

  if (compact) {
    return (
      <div className="wa-compact" aria-label="Vista previa de tu cuenta de WhatsApp">
        <span className="mini-island" aria-hidden="true" />
        <PreviewHeader name={name} initials={initials} />
      </div>
    );
  }

  if (embedded) {
    return <div className="wa-embedded">{thread}</div>;
  }

  return (
    <article className="wa-card" aria-label="Vista previa de tu cuenta de WhatsApp">
      {thread}
    </article>
  );
}

function PreviewHeader({ name, initials }: { name: string; initials: string }) {
  return (
    <header className="wa-head">
      <span className="wa-avatar" aria-hidden="true" data-testid="wa-initials">
        {initials}
      </span>
      <div className="wa-id">
        <p className="wa-name">
          <span data-testid="wa-company">{name}</span>
          <Verified />
        </p>
        <p className="wa-sub">Cuenta de empresa</p>
      </div>
    </header>
  );
}

function Verified() {
  return (
    <svg className="verified" viewBox="0 0 16 16" role="img" aria-label="Cuenta verificada">
      <circle cx="8" cy="8" r="8" fill="#1C6B3A" />
      <path
        d="M4.7 8.2 6.9 10.3 11.4 5.7"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ConnectionRail({
  stage,
  mode,
  duration,
  playId,
  held,
  onSelect,
  className = '',
}: {
  stage: StoryStage;
  mode: RailMode;
  duration: number;
  playId: number;
  held: boolean;
  onSelect: (stage: StoryStage) => void;
  className?: string;
}) {
  const states = storyRailStates(stage, mode);
  return (
    <div className={`rail ${mode} ${className}`.trim()} aria-label="Progreso de la conexión">
      <div className="rail-progress" aria-hidden="true">
        <span key={playId} className={held ? 'is-held' : undefined} style={{ animationDuration: `${duration}ms` }} />
      </div>
      {RAIL.map((step, index) => {
        const value = (index + 1) as StoryStage;
        return (
          <button
            key={step.id}
            type="button"
            className={`rail-step ${states[index]}`}
            aria-pressed={stage === value}
            onClick={() => onSelect(value)}
          >
            <span className="rail-dot">{states[index] === 'done' ? '✓' : step.id}</span>
            <span className="rail-label">{step.label}</span>
          </button>
        );
      })}
    </div>
  );
}
