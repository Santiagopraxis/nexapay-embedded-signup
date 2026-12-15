const STEP_LABELS: Record<string, string> = {
  ACCOUNT_CREATION: 'creación de la cuenta',
  ACCOUNT_SELECTION: 'elección de la cuenta',
  BUSINESS_ACCOUNT_SELECTION: 'elección del portafolio',
  BUSINESS_INFO: 'datos de la empresa',
  CATALOG_SETUP: 'configuración del catálogo',
  PHONE_NUMBER_ADDITION: 'alta del número',
  PHONE_NUMBER_SELECTION: 'elección del número',
  PHONE_NUMBER_SETUP: 'configuración del número',
  PHONE_NUMBER_VERIFICATION: 'verificación del número',
  WABA_CREATION: 'creación de la cuenta de WhatsApp',
  WABA_PHONE_PROFILE_PICKER: 'elección de la cuenta y el número',
  WABA_SELECTION: 'elección de la cuenta de WhatsApp',
  WHATSAPP_BUSINESS_PROFILE_SETUP: 'perfil de WhatsApp de la empresa',
};

export function describeCancelStep(step: string | null): string | null {
  if (!step) return null;
  return STEP_LABELS[step] ?? null;
}
