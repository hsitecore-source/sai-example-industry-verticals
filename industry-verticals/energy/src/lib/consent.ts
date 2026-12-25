/**
 * Consent gate. Hosts built with NEXT_PUBLIC_REQUIRE_CONSENT=true start tracking and personalisation
 * only after the visitor accepts. Other hosts behave as before.
 */
export const CONSENT_COOKIE = 'sn_consent';
export const consentRequired = process.env.NEXT_PUBLIC_REQUIRE_CONSENT === 'true';

export type Consent = 'accept' | 'decline';

export const readConsent = (): Consent | null => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(accept|decline)`));
  return (match?.[1] as Consent) || null;
};

/** Session cookie: the choice lasts until the browser is closed */
export const storeConsent = (choice: Consent): void => {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE}=${choice}; Path=/; SameSite=Lax${secure}`;
};
