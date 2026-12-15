import { describe, expect, it } from 'vitest';
import { DEFAULT_META_APP_ID, DEFAULT_META_CONFIG_ID, firstFilled, metaConfig } from './config';

describe('firstFilled', () => {
  it('uses the first non-empty value', () => {
    expect(firstFilled([undefined, '  ', ' 2260 '], 'fallback')).toBe('2260');
  });

  it('falls back when every value is blank', () => {
    expect(firstFilled([undefined, '   '], 'fallback')).toBe('fallback');
  });
});

describe('metaConfig defaults', () => {
  it('uses the fluXOne Meta app and Embedded Signup config', () => {
    expect(metaConfig.appId).toBe(DEFAULT_META_APP_ID);
    expect(metaConfig.configId).toBe(DEFAULT_META_CONFIG_ID);
    expect(DEFAULT_META_APP_ID).toBe('2126149964842399');
    expect(DEFAULT_META_CONFIG_ID).toBe('2260814227984330');
    expect(metaConfig.onboardingEndpoint).toBe('');
  });
});
