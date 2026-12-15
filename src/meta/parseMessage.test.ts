import { describe, expect, it } from 'vitest';
import { parseEmbeddedSignupMessage } from './parseMessage';

const origin = 'https://www.facebook.com';

describe('parseEmbeddedSignupMessage', () => {
  it('rejects origins that are not the Meta popup', () => {
    const payload = JSON.stringify({
      type: 'WA_EMBEDDED_SIGNUP',
      event: 'FINISH',
      data: { waba_id: '1', phone_number_id: '2' },
    });

    expect(parseEmbeddedSignupMessage('https://evilfacebook.com', payload)).toBeNull();
    expect(parseEmbeddedSignupMessage('https://www.facebook.com.evil.test', payload)).toBeNull();
    expect(parseEmbeddedSignupMessage('http://www.facebook.com', payload)).toBeNull();
    expect(parseEmbeddedSignupMessage('https://facebook.com', payload)).toBeNull();
  });

  it('parses a string FINISH payload and a nested string data object', () => {
    const event = parseEmbeddedSignupMessage(
      'https://web.facebook.com',
      JSON.stringify({
        type: 'WA_EMBEDDED_SIGNUP',
        event: 'FINISH',
        data: JSON.stringify({
          waba_id: '524126980791429',
          phone_number_id: 106540352242922,
          business_id: '2729063490586005',
        }),
      }),
    );

    expect(event).toEqual({
      kind: 'finish',
      event: 'FINISH',
      wabaId: '524126980791429',
      phoneNumberId: '106540352242922',
      businessId: '2729063490586005',
    });
  });

  it('parses FINISH_ONLY_WABA without a phone number', () => {
    const event = parseEmbeddedSignupMessage(origin, {
      type: 'WA_EMBEDDED_SIGNUP',
      event: 'FINISH_ONLY_WABA',
      data: { waba_id: '99', business_id: '50' },
    });

    expect(event).toMatchObject({
      kind: 'finish',
      event: 'FINISH_ONLY_WABA',
      wabaId: '99',
      phoneNumberId: null,
      businessId: '50',
    });
  });

  it('parses the WhatsApp Business app finish event', () => {
    const event = parseEmbeddedSignupMessage(origin, {
      type: 'WA_EMBEDDED_SIGNUP',
      event: 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
      data: { waba_id: '77' },
    });

    expect(event).toMatchObject({
      kind: 'finish',
      event: 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
      phoneNumberId: null,
    });
  });

  it('parses CANCEL and ERROR', () => {
    expect(
      parseEmbeddedSignupMessage(origin, {
        type: 'WA_EMBEDDED_SIGNUP',
        event: 'CANCEL',
        data: { current_step: 'PHONE_NUMBER_SETUP' },
      }),
    ).toEqual({ kind: 'cancel', currentStep: 'PHONE_NUMBER_SETUP' });

    expect(
      parseEmbeddedSignupMessage(origin, {
        type: 'WA_EMBEDDED_SIGNUP',
        event: 'ERROR',
        data: {
          error_message: '  El nombre verificado no cumple <b>las reglas</b>.  ',
          error_code: 524126,
          session_id: 'f34b51dab5e0498',
        },
      }),
    ).toEqual({
      kind: 'error',
      errorMessage: 'El nombre verificado no cumple las reglas.',
      errorCode: '524126',
      sessionId: 'f34b51dab5e0498',
    });
  });

  it('ignores unrelated facebook messages', () => {
    expect(parseEmbeddedSignupMessage(origin, 'cb=123')).toBeNull();
    expect(parseEmbeddedSignupMessage(origin, { type: 'OTHER', event: 'FINISH' })).toBeNull();
  });
});
