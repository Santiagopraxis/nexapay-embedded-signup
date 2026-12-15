export interface OnboardingPayload {
  code: string;
  waba_id: string | null;
  phone_number_id: string | null;
  business_id: string | null;
  company_name: string;
}

export class OnboardingRequestError extends Error {
  readonly status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = 'OnboardingRequestError';
    this.status = status;
  }
}

export function cleanCompanyName(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
}

export function buildOnboardingPayload(input: {
  code: string;
  wabaId: string | null;
  phoneNumberId: string | null;
  businessId: string | null;
  companyName: string;
}): OnboardingPayload {
  return {
    code: input.code,
    waba_id: input.wabaId,
    phone_number_id: input.phoneNumberId,
    business_id: input.businessId,
    company_name: cleanCompanyName(input.companyName),
  };
}

function readServerMessage(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;
  for (const key of ['message', 'error', 'detail']) {
    const value = record[key];
    if (typeof value === 'string') {
      const cleaned = value.replace(/\s+/g, ' ').trim();
      if (cleaned) return cleaned.slice(0, 240);
    }
  }
  return null;
}

export async function postOnboarding(endpoint: string, payload: OnboardingPayload): Promise<void> {
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    const name = error instanceof DOMException ? error.name : '';
    if (name === 'TimeoutError' || name === 'AbortError') {
      throw new OnboardingRequestError('El servidor de fluXOne tardó demasiado en responder.', null);
    }
    throw new OnboardingRequestError(
      'No hubo respuesta del servidor de fluXOne. Revisa la conexión e inténtalo de nuevo.',
      null,
    );
  }

  if (response.ok) return;

  let detail: string | null = null;
  try {
    detail = readServerMessage(await response.json());
  } catch {
    detail = null;
  }

  throw new OnboardingRequestError(
    detail ?? 'El servidor de fluXOne no pudo guardar la conexión.',
    response.status,
  );
}
