import { AUTH_COOKIE_MAX_AGE, AUTH_COOKIE_NAME } from '@/constants/auth.constants';

/**
 * Cookie du JWT, avec les mêmes options partout (lecture comme écriture).
 * `secure` suit le protocole de la page : actif en https, inactif en http (dev,
 * preview sur le réseau local), où le navigateur rejetterait un cookie Secure.
 */
export const useAuthCookie = () =>
  useCookie<string | null>(AUTH_COOKIE_NAME, {
    default: () => null,
    maxAge: AUTH_COOKIE_MAX_AGE,
    sameSite: 'lax',
    secure: useRequestURL().protocol === 'https:',
    path: '/',
  });
