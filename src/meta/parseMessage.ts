const ALLOWED_ORIGINS = new Set(['https://www.facebook.com', 'https://web.facebook.com']);

const FINISH_EVENTS = new Set([
  'FINISH',
  'FINISH_ONLY_WABA',
  'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
]);

export interface FinishDetails {
  event: 'FINISH' | 'FINISH_ONLY_WABA' | 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING';
  wabaId: string | null;
  phoneNumberId: string | null;
  businessId: string | null;
}

export type EmbeddedSignupEvent =
  | ({ kind: 'finish' } & FinishDetails)
  | { kind: 'cancel'; currentStep: string | null }
  | {
      kind: 'error';
      errorMessage: string | null;
      errorCode: string | null;
      sessionId: string | null;
    };

function unwrapJson(value: unknown): unknown {
  let current = value;
  for (let depth = 0; depth < 2; depth += 1) {
    if (typeof current !== 'string') return current;
    try {
      current = JSON.parse(current) as unknown;
    } catch {
      return null;
    }
  }
  return current;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asId(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) return String(Math.trunc(value));
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function asMessage(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, 280) : null;
}

export function parseEmbeddedSignupMessage(origin: string, data: unknown): EmbeddedSignupEvent | null {
  if (!ALLOWED_ORIGINS.has(origin)) return null;

  const payload = asRecord(unwrapJson(data));
  if (!payload || payload.type !== 'WA_EMBEDDED_SIGNUP') return null;

  const eventName = payload.event;
  const details = asRecord(unwrapJson(payload.data)) ?? {};

  if (typeof eventName === 'string' && FINISH_EVENTS.has(eventName)) {
    return {
      kind: 'finish',
      event: eventName as FinishDetails['event'],
      wabaId: asId(details.waba_id),
      phoneNumberId: asId(details.phone_number_id),
      businessId: asId(details.business_id),
    };
  }

  if (eventName === 'CANCEL') {
    return { kind: 'cancel', currentStep: asId(details.current_step) };
  }

  if (eventName === 'ERROR') {
    return {
      kind: 'error',
      errorMessage: asMessage(details.error_message),
      errorCode: asId(details.error_code),
      sessionId: asId(details.session_id),
    };
  }

  return null;
}
