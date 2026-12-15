import { useCallback, useEffect, useRef, useState } from 'react';
import { metaConfig } from '../config';
import { loadFacebookSdk, type FacebookSDK } from './facebookSdk';
import { embeddedSignupLoginOptions } from './loginOptions';
import {
  buildOnboardingPayload,
  cleanCompanyName,
  OnboardingRequestError,
  postOnboarding,
} from './onboardingClient';
import { parseEmbeddedSignupMessage, type FinishDetails } from './parseMessage';

export type Phase =
  | 'ready'
  | 'preparing'
  | 'awaiting_meta'
  | 'submitting'
  | 'success'
  | 'preview'
  | 'cancelled'
  | 'error'
  | 'popup_blocked'
  | 'sdk_error'
  | 'submit_error'
  | 'finished_without_code';

export interface SignupResult {
  wabaId: string | null;
  phoneNumberId: string | null;
  businessId: string | null;
  companyName: string;
  synced: boolean;
}

export interface FlowNotice {
  message: string | null;
  step: string | null;
  errorCode: string | null;
  sessionId: string | null;
  httpStatus: number | null;
}

const EMPTY_NOTICE: FlowNotice = {
  message: null,
  step: null,
  errorCode: null,
  sessionId: null,
  httpStatus: null,
};

export function useEmbeddedSignup() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [sdkStatus, setSdkStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [result, setResult] = useState<SignupResult | null>(null);
  const [notice, setNotice] = useState<FlowNotice | null>(null);

  const companyRef = useRef('');
  const codeRef = useRef<string | null>(null);
  const sessionRef = useRef<FinishDetails | null>(null);
  const settledRef = useRef(false);
  const activeRef = useRef(false);
  const attemptRef = useRef(0);
  const phaseRef = useRef<Phase>('ready');
  const mountedRef = useRef(true);

  phaseRef.current = phase;

  const settle = useCallback((next: Phase, nextNotice: FlowNotice | null = null, nextResult: SignupResult | null = null) => {
    settledRef.current = true;
    activeRef.current = false;
    if (!mountedRef.current) return;
    setNotice(nextNotice);
    setResult(nextResult);
    setPhase(next);
  }, []);

  const completeRef = useRef<() => void>(() => {});

  completeRef.current = () => {
    const code = codeRef.current;
    const session = sessionRef.current;
    if (!code || !session || settledRef.current) return;

    if (!session.wabaId && !session.phoneNumberId) {
      settle('error', {
        ...EMPTY_NOTICE,
        message:
          'Meta cerró el registro sin los identificadores de la cuenta. Inténtalo de nuevo y haz clic en Finalizar en la última pantalla.',
      });
      return;
    }

    const payload = buildOnboardingPayload({
      code,
      wabaId: session.wabaId,
      phoneNumberId: session.phoneNumberId,
      businessId: session.businessId,
      companyName: companyRef.current,
    });

    const view: SignupResult = {
      wabaId: payload.waba_id,
      phoneNumberId: payload.phone_number_id,
      businessId: payload.business_id,
      companyName: payload.company_name,
      synced: false,
    };

    settledRef.current = true;
    activeRef.current = false;

    if (!metaConfig.onboardingEndpoint) {
      if (!mountedRef.current) return;
      setNotice(null);
      setResult(view);
      setPhase('preview');
      return;
    }

    if (mountedRef.current) {
      setNotice(null);
      setResult(view);
      setPhase('submitting');
    }

    void postOnboarding(metaConfig.onboardingEndpoint, payload)
      .then(() => {
        if (!mountedRef.current) return;
        setResult({ ...view, synced: true });
        setPhase('success');
      })
      .catch((error: unknown) => {
        if (!mountedRef.current) return;
        const httpStatus = error instanceof OnboardingRequestError ? error.status : null;
        const message =
          error instanceof OnboardingRequestError
            ? error.message
            : 'El servidor de fluXOne no pudo guardar la conexión.';
        setResult(view);
        setNotice({ ...EMPTY_NOTICE, message, httpStatus });
        setPhase('submit_error');
      });
  };

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;
    loadFacebookSdk(metaConfig.appId)
      .then(() => {
        if (!cancelled) setSdkStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setSdkStatus('error');
      });
    return () => {
      cancelled = true;
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!activeRef.current || settledRef.current) return;
      const parsed = parseEmbeddedSignupMessage(event.origin, event.data);
      if (!parsed) return;

      if (parsed.kind === 'cancel') {
        settle('cancelled', { ...EMPTY_NOTICE, step: parsed.currentStep });
        return;
      }

      if (parsed.kind === 'error') {
        settle('error', {
          ...EMPTY_NOTICE,
          message: parsed.errorMessage,
          errorCode: parsed.errorCode,
          sessionId: parsed.sessionId,
        });
        return;
      }

      sessionRef.current = parsed;
      completeRef.current();
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [settle]);

  const launch = useCallback(
    (companyName: string) => {
      const current = phaseRef.current;
      if (current === 'preparing' || current === 'awaiting_meta' || current === 'submitting') return;
      if (activeRef.current && !settledRef.current) return;

      const attempt = ++attemptRef.current;
      activeRef.current = true;
      settledRef.current = false;
      codeRef.current = null;
      sessionRef.current = null;
      companyRef.current = cleanCompanyName(companyName);
      setResult(null);
      setNotice(null);

      const open = (sdk: FacebookSDK) => {
        if (attemptRef.current !== attempt) return;
        setPhase('awaiting_meta');
        const started = performance.now();

        const arm = (delay: number, action: () => void) => {
          window.setTimeout(() => {
            if (attemptRef.current !== attempt || settledRef.current) return;
            action();
          }, delay);
        };

        try {
          sdk.login((response) => {
            if (attemptRef.current !== attempt || settledRef.current) return;
            const code = response.authResponse?.code?.trim() ?? '';

            if (code) {
              codeRef.current = code;
              completeRef.current();
              if (!settledRef.current) {
                arm(8000, () => {
                  settle('error', {
                    ...EMPTY_NOTICE,
                    message:
                      'Meta entregó la autorización, pero no los datos de la cuenta de WhatsApp. Inténtalo de nuevo y no cierres la ventana antes de hacer clic en Finalizar.',
                  });
                });
              }
              return;
            }

            if (response.authResponse?.accessToken) {
              settle('error', {
                ...EMPTY_NOTICE,
                message:
                  'Meta respondió sin el código temporal. La configuración de Embedded Signup tiene que pedir un código, no un token en el navegador.',
              });
              return;
            }

            arm(700, () => {
              const session = sessionRef.current;
              if (session) {
                settle(
                  'finished_without_code',
                  {
                    ...EMPTY_NOTICE,
                    message:
                      'Meta registró la cuenta, pero no entregó el código de autorización. En la última pantalla hay que hacer clic en Finalizar. Cerrar la ventana en ese paso no conecta fluXOne.',
                  },
                  {
                    wabaId: session.wabaId,
                    phoneNumberId: session.phoneNumberId,
                    businessId: session.businessId,
                    companyName: companyRef.current,
                    synced: false,
                  },
                );
                return;
              }

              const blocked = performance.now() - started < 1500;
              settle(blocked ? 'popup_blocked' : 'cancelled', blocked ? null : EMPTY_NOTICE);
            });
          }, embeddedSignupLoginOptions(metaConfig.configId));
        } catch {
          settle('sdk_error', {
            ...EMPTY_NOTICE,
            message: 'No se pudo abrir el registro de Meta.',
          });
        }
      };

      const existing = window.FB;
      if (existing) {
        open(existing);
        return;
      }

      setPhase('preparing');
      loadFacebookSdk(metaConfig.appId)
        .then((sdk) => {
          if (attemptRef.current !== attempt) return;
          setSdkStatus('ready');
          open(sdk);
        })
        .catch(() => {
          if (attemptRef.current !== attempt) return;
          setSdkStatus('error');
          settle('sdk_error', {
            ...EMPTY_NOTICE,
            message:
              'No se pudo cargar el servicio de Meta. Revisa tu conexión y vuelve a intentarlo.',
          });
        });
    },
    [settle],
  );

  const reset = useCallback(() => {
    attemptRef.current += 1;
    activeRef.current = false;
    settledRef.current = false;
    codeRef.current = null;
    sessionRef.current = null;
    setResult(null);
    setNotice(null);
    setPhase('ready');
  }, []);

  return { phase, sdkStatus, result, notice, launch, reset };
}
