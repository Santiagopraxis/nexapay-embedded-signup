/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_META_APP_ID?: string;
  readonly VITE_META_CONFIG_ID?: string;
  readonly VITE_ONBOARDING_ENDPOINT?: string;
  readonly NEXT_PUBLIC_META_APP_ID?: string;
  readonly NEXT_PUBLIC_META_CONFIG_ID?: string;
  readonly NEXT_PUBLIC_ONBOARDING_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
