/** Catégorie d'une erreur d'appel à l'API. */
export type ApiErrorKind = 'network' | 'unauthorized' | 'not-found' | 'conflict' | 'rate-limited' | 'client' | 'server' | 'unknown';

/**
 * Erreur levée par `useApi` quand la requête n'a reçu aucune réponse.
 * Le marqueur est porté par `data`, que Nuxt conserve quand il enveloppe l'erreur
 * (`useAsyncData`) et transmet du rendu serveur au client ; le code HTTP, lui,
 * deviendrait 500 par défaut.
 */
export class ApiNetworkError extends Error {
  readonly data = { networkError: true } as const;

  constructor(cause?: unknown) {
    super('Serveur injoignable', { cause });
    this.name = 'ApiNetworkError';
  }
}

/** Vrai si `$fetch` a échoué sans réponse HTTP (réseau, serveur arrêté, CORS, timeout). */
export function isNetworkFailure(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { name?: unknown; data?: { networkError?: unknown } };
  if (e.data?.networkError === true) return true;
  return e.name === 'FetchError' && getStatusCode(error) === undefined;
}

/**
 * Vrai si l'erreur vient d'une réponse HTTP. Nuxt donne le code 500 par défaut à
 * toute erreur levée dans `useAsyncData` (ex. un bug JS) : sans `data` ni
 * `statusMessage` recopiés de la réponse, ce 500 n'est pas une erreur du serveur.
 */
function isHttpResponseError(error: object): boolean {
  const e = error as { name?: unknown; data?: unknown; statusMessage?: unknown };
  return e.name === 'FetchError' || e.data !== undefined || !!e.statusMessage;
}

/** Code HTTP d'une erreur `$fetch` (ofetch), ou `undefined` si aucune réponse n'a été reçue. */
export function getStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const e = error as { statusCode?: unknown; status?: unknown; response?: { status?: unknown } };
  const status = e.statusCode ?? e.status ?? e.response?.status;
  return typeof status === 'number' ? status : undefined;
}

/**
 * Classe une erreur d'appel à l'API. Sans code HTTP, la requête n'a pas abouti
 * (serveur injoignable, pas de réseau, CORS, timeout) : c'est une erreur réseau.
 */
export function getApiErrorKind(error: unknown): ApiErrorKind {
  if (!error || typeof error !== 'object') return 'unknown';
  if (isNetworkFailure(error)) return 'network';
  const status = getStatusCode(error);
  if (status === undefined) return 'unknown';
  if (status >= 500 && !isHttpResponseError(error)) return 'unknown';
  if (status === 401 || status === 403) return 'unauthorized';
  if (status === 404) return 'not-found';
  if (status === 409) return 'conflict';
  if (status === 429) return 'rate-limited';
  if (status >= 500) return 'server';
  if (status >= 400) return 'client';
  return 'unknown';
}

const GENERIC_MESSAGES: Record<ApiErrorKind, string> = {
  'network': 'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.',
  'unauthorized': 'Ta session a expiré. Reconnecte-toi.',
  'not-found': 'Élément introuvable.',
  'conflict': 'Cette action entre en conflit avec des données existantes.',
  'rate-limited': 'Trop de tentatives. Réessaie dans quelques minutes.',
  'client': 'La requête est invalide.',
  'server': 'Le serveur rencontre un problème. Réessaie plus tard.',
  'unknown': 'Une erreur inattendue est survenue.',
};

/**
 * Message lisible (en français) pour une erreur d'API. `overrides` permet de
 * préciser le message d'une catégorie selon le contexte (ex. identifiants).
 */
export function getApiErrorMessage(
  error: unknown,
  overrides: Partial<Record<ApiErrorKind, string>> = {},
): string {
  const kind = getApiErrorKind(error);
  return overrides[kind] ?? GENERIC_MESSAGES[kind];
}
