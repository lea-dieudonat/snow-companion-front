import { AUTH_COOKIE_MAX_AGE, AUTH_COOKIE_NAME } from '@/constants/auth.constants';

/**
 * Cookie du JWT, avec les mêmes options partout (lecture comme écriture).
 * `secure` est désactivé en développement pour fonctionner sur http://localhost.
 */
export const useAuthCookie = () =>
  useCookie<string | null>(AUTH_COOKIE_NAME, {
    default: () => null,
    maxAge: AUTH_COOKIE_MAX_AGE,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
  });
