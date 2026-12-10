// Copied from the dashboard's src/lib/lastUsedLoginProvider.ts. The dashboard
// reads the cookie on the server (getLastUsedLoginProvider) and hands the
// provider to the sign-in form; the gallery sets it from a fixture instead.
export const LAST_USED_LOGIN_PROVIDER_COOKIE = 'gt_last_used_login_provider';
export const LAST_USED_LOGIN_PROVIDER_MAX_AGE = 60 * 60 * 24 * 365;

const loginProviders = ['email', 'github', 'google', 'sso'] as const;

export type LoginProvider = (typeof loginProviders)[number];

export function parseLastUsedLoginProvider(
  value: string | null | undefined
): LoginProvider | null {
  return loginProviders.find((provider) => provider === value) ?? null;
}
