import { describe, expect, it } from 'vitest';
import { embeddedSignupLoginOptions } from './loginOptions';

describe('embeddedSignupLoginOptions', () => {
  it('matches the Embedded Signup v4 launch contract', () => {
    expect(embeddedSignupLoginOptions('2260814227984330')).toEqual({
      config_id: '2260814227984330',
      response_type: 'code',
      override_default_response_type: true,
      extras: {
        setup: {},
        featureType: '',
        sessionInfoVersion: '3',
      },
    });
  });
});
