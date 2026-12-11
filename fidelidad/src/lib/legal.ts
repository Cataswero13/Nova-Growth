/**
 * Datos de quien opera WinkCard. Se muestran en el aviso de privacidad y en los términos.
 * Completa `legalName` y `address` cuando los tengas (razón social y domicilio fiscal):
 * la LFPDPPP pide identificar al responsable con su domicilio.
 */
export const OPERATOR = {
  brand: "Nova Growth",
  legalName: null as string | null,
  address: null as string | null,
  email: "catas2619@icloud.com",
  whatsappDisplay: "56 6651 1658",
  whatsappNumber: "525666511658",
  updated: "7 de diciembre de 2026",
};

export const operatorIdentity = () =>
  [OPERATOR.legalName ? `${OPERATOR.brand} (${OPERATOR.legalName})` : OPERATOR.brand, OPERATOR.address]
    .filter(Boolean)
    .join(", con domicilio en ");
