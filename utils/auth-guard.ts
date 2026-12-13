import { DEFAULT_AUTHENTICATED_ROUTE, PUBLIC_ROUTES } from '@/constants/auth.constants';

/** Résultat de la vérification du token auprès de l'API (`GET /auth/me`). */
export type SessionStatus = 'authenticated' | 'anonymous' | 'unreachable';

export const isPublicRoute = (path: string) =>
  (PUBLIC_ROUTES as readonly string[]).includes(path);

/** N'accepte qu'un chemin interne (évite une redirection ouverte vers un autre site). */
export function sanitizeRedirect(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_AUTHENTICATED_ROUTE;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return DEFAULT_AUTHENTICATED_ROUTE;
  }
  if (isPublicRoute(value.split(/[?#]/)[0] ?? '')) return DEFAULT_AUTHENTICATED_ROUTE;
  return value;
}

/**
 * Décide de la redirection d'une navigation, ou `null` pour la laisser passer.
 * - page protégée sans session valide → `/login?redirect=…`
 * - page publique (login, register) avec une session valide → page demandée ou accueil
 * - API injoignable : on ne déconnecte pas, la page affichera son état d'erreur.
 */
export function resolveAuthRedirect(params: {
  path: string;
  fullPath: string;
  redirectQuery?: unknown;
  status: SessionStatus;
}): string | null {
  const { path, fullPath, redirectQuery, status } = params;

  if (isPublicRoute(path)) {
    return status === 'authenticated' ? sanitizeRedirect(redirectQuery) : null;
  }

  if (status === 'anonymous') {
    return fullPath === DEFAULT_AUTHENTICATED_ROUTE
      ? '/login'
      : `/login?redirect=${encodeURIComponent(fullPath)}`;
  }

  return null;
}
