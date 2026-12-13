/** Nom du cookie qui porte le JWT. */
export const AUTH_COOKIE_NAME = 'auth_token';

/** Durée de vie du cookie : alignée sur `JWT_EXPIRES_IN` du backend (7 jours par défaut). */
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

/** Pages accessibles sans être connecté. */
export const PUBLIC_ROUTES = ['/login', '/register'] as const;

/** Page d'arrivée par défaut après connexion. */
export const DEFAULT_AUTHENTICATED_ROUTE = '/';
