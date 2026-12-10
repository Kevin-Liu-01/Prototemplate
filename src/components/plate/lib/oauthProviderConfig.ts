// Copied from the dashboard's src/lib/oauthProviderConfig.ts. The constants
// it imported from @generaltranslation/node are declared here with the same
// values, so the consent and device pages read the same scope list. The
// provider options builder (getOAuthProviderOptions) and the scope parser
// are left out: they serve the auth server and no page calls them.

/** The first-party scope that stands for the account's whole dashboard access. */
export const WILDCARD_TOKEN_SCOPE = 'gt:*';

/** The client id of the gt CLI. */
export const GT_CLI_OAUTH_CLIENT_ID = 'gt-cli';

/** The client id of the docs playground (@generaltranslation/settings auth.ts). */
export const DOCS_PLAYGROUND_OAUTH_CLIENT_ID = 'gt-docs-playground';

/**
 * The permissions a third-party client may ask for, in the order shown:
 * the organization keys, then PROJECT_API_KEY_GRANTABLE_PERMISSION_KEYS
 * (@generaltranslation/node auth/apiKeyPermissions.ts).
 */
export const THIRD_PARTY_OAUTH_PERMISSION_KEYS = [
  'org:projects:create',
  'org:context:read',
  'org:context:write',
  'org:assets:write',
  'project:write',
  'project:context:read',
  'project:context:write',
  'project:files:read',
  'project:files:write',
  'project:translations:generate',
  'project:translations:enqueue',
] as const;

/**
 * Scopes a dynamically registered client may hold. Excludes `gt:*`: only the
 * seeded first-party client rows carry it.
 */
const dynamicClientScopes = [
  'openid',
  'profile',
  'offline_access',
  ...THIRD_PARTY_OAUTH_PERMISSION_KEYS,
] as const;

export const oauthScopes = [
  ...dynamicClientScopes,
  WILDCARD_TOKEN_SCOPE,
] as const;

export type OAuthScope = (typeof oauthScopes)[number];

/**
 * Clients General Translation ships. Cached by the provider and immutable
 * through the client CRUD endpoints; the consent page shows them as verified
 * with a fixed permission set instead of the third-party warning.
 */
export const trustedOAuthClientIds = new Set([
  GT_CLI_OAUTH_CLIENT_ID,
  DOCS_PLAYGROUND_OAUTH_CLIENT_ID,
]);
