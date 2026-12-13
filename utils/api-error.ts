/** Catégorie d'une erreur d'appel à l'API. */
export type ApiErrorKind = 'network' | 'unauthorized' | 'not-found' | 'conflict' | 'rate-limited' | 'client' | 'server' | 'unknown';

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
  const status = getStatusCode(error);
  if (status === undefined) {
    return 'name' in error && (error as { name?: unknown }).name === 'FetchError' ? 'network' : 'unknown';
  }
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
