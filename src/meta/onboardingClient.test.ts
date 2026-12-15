import { describe, expect, it } from 'vitest';
import { buildOnboardingPayload, cleanCompanyName } from './onboardingClient';

describe('onboarding payload', () => {
  it('posts exactly the five backend fields', () => {
    const payload = buildOnboardingPayload({
      code: 'AQB-temp',
      wabaId: '123',
      phoneNumberId: null,
      businessId: '999',
      companyName: '  Andes\nLogística  ',
    });

    expect(Object.keys(payload)).toEqual([
      'code',
      'waba_id',
      'phone_number_id',
      'business_id',
      'company_name',
    ]);
    expect(payload).toEqual({
      code: 'AQB-temp',
      waba_id: '123',
      phone_number_id: null,
      business_id: '999',
      company_name: 'Andes Logística',
    });
  });

  it('caps the company name', () => {
    expect(cleanCompanyName(` ${'a'.repeat(200)} `)).toHaveLength(120);
  });
});
