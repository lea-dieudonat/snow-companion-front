/** Nom du cookie qui porte le JWT. */
export const AUTH_COOKIE_NAME = 'auth_token';

/** Durée de vie du cookie : alignée sur `JWT_EXPIRES_IN` du backend (7 jours par défaut). */
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

/** Pages réservées aux visiteurs : un utilisateur connecté en est redirigé. */
export const GUEST_ROUTES = ['/login', '/register'] as const;

/** Pages accessibles sans être connecté (visiteurs comme utilisateurs connectés). */
export const PUBLIC_ROUTES = [...GUEST_ROUTES, '/about'] as const;

/** Page d'arrivée par défaut après connexion. */
export const DEFAULT_AUTHENTICATED_ROUTE = '/';
