export function embeddedSignupLoginOptions(configId: string) {
  return {
    config_id: configId,
    response_type: 'code' as const,
    override_default_response_type: true,
    extras: {
      setup: {} as Record<string, never>,
      featureType: '' as const,
      sessionInfoVersion: '3' as const,
    },
  };
}

export type EmbeddedSignupLoginOptions = ReturnType<typeof embeddedSignupLoginOptions>;
