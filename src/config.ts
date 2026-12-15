export const DEFAULT_META_APP_ID = '2126149964842399';
export const DEFAULT_META_CONFIG_ID = '2260814227984330';
export const GRAPH_API_VERSION = 'v25.0';

export function firstFilled(values: Array<string | undefined>, fallback = ''): string {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return fallback;
}

function readEnv(
  viteName: keyof ImportMetaEnv,
  nextName: keyof ImportMetaEnv,
  fallback = '',
): string {
  return firstFilled([import.meta.env[viteName], import.meta.env[nextName]], fallback);
}

export const metaConfig = {
  appId: readEnv('VITE_META_APP_ID', 'NEXT_PUBLIC_META_APP_ID', DEFAULT_META_APP_ID),
  configId: readEnv('VITE_META_CONFIG_ID', 'NEXT_PUBLIC_META_CONFIG_ID', DEFAULT_META_CONFIG_ID),
  onboardingEndpoint: readEnv('VITE_ONBOARDING_ENDPOINT', 'NEXT_PUBLIC_ONBOARDING_ENDPOINT'),
};
