import { DEFAULT_AUTHENTICATED_ROUTE, GUEST_ROUTES, PUBLIC_ROUTES } from '@/constants/auth.constants';

/** Résultat de la vérification du token auprès de l'API (`GET /auth/me`). */
export type SessionStatus = 'authenticated' | 'anonymous' | 'unreachable';

export const isPublicRoute = (path: string) =>
  (PUBLIC_ROUTES as readonly string[]).includes(path);

export const isGuestRoute = (path: string) =>
  (GUEST_ROUTES as readonly string[]).includes(path);

/** N'accepte qu'un chemin interne (évite une redirection ouverte vers un autre site). */
export function sanitizeRedirect(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_AUTHENTICATED_ROUTE;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return DEFAULT_AUTHENTICATED_ROUTE;
  }
  if (isGuestRoute(value.split(/[?#]/)[0] ?? '')) return DEFAULT_AUTHENTICATED_ROUTE;
  return value;
}

/**
 * Décide de la redirection d'une navigation, ou `null` pour la laisser passer.
 * - page protégée sans session valide → `/login?redirect=…`
 * - page visiteur (login, register) avec une session valide → page demandée ou accueil
 * - page publique (à propos) : toujours accessible
 * - API injoignable : on ne déconnecte pas, la page affichera son état d'erreur.
 */
export function resolveAuthRedirect(params: {
  path: string;
  fullPath: string;
  redirectQuery?: unknown;
  status: SessionStatus;
}): string | null {
  const { path, fullPath, redirectQuery, status } = params;

  if (isGuestRoute(path)) {
    return status === 'authenticated' ? sanitizeRedirect(redirectQuery) : null;
  }

  if (isPublicRoute(path)) return null;

  if (status === 'anonymous') {
    return fullPath === DEFAULT_AUTHENTICATED_ROUTE
      ? '/login'
      : `/login?redirect=${encodeURIComponent(fullPath)}`;
  }

  return null;
}

/**
 * Query de l'onboarding (inscription → profil → première session), qui transmet
 * la page demandée avant l'inscription pour y revenir à la fin.
 */
export function onboardingQuery(redirectQuery: unknown): Record<string, string> {
  return typeof redirectQuery === 'string'
    ? { onboarding: '1', redirect: redirectQuery }
    : { onboarding: '1' };
}
