import { describe, it, expect } from 'vitest';
import { onboardingQuery, resolveAuthRedirect, sanitizeRedirect } from '@/utils/auth-guard';

describe('resolveAuthRedirect', () => {
  it('renvoie vers /login une page protégée sans session, en mémorisant la page', () => {
    expect(resolveAuthRedirect({ path: '/stations/42', fullPath: '/stations/42?tab=meteo', status: 'anonymous' }))
      .toBe('/login?redirect=%2Fstations%2F42%3Ftab%3Dmeteo');
  });

  it('renvoie vers /login sans paramètre depuis l\'accueil', () => {
    expect(resolveAuthRedirect({ path: '/', fullPath: '/', status: 'anonymous' })).toBe('/login');
  });

  it('laisse passer une page protégée avec une session valide', () => {
    expect(resolveAuthRedirect({ path: '/sessions/add-session', fullPath: '/sessions/add-session', status: 'authenticated' }))
      .toBeNull();
  });

  it('laisse passer si l\'API est injoignable (pas de déconnexion abusive)', () => {
    expect(resolveAuthRedirect({ path: '/tracking', fullPath: '/tracking', status: 'unreachable' })).toBeNull();
  });

  it('redirige un utilisateur déjà connecté hors de /login', () => {
    expect(resolveAuthRedirect({ path: '/login', fullPath: '/login', status: 'authenticated' })).toBe('/');
    expect(resolveAuthRedirect({ path: '/register', fullPath: '/register', redirectQuery: '/trips', status: 'authenticated' }))
      .toBe('/trips');
  });

  it('laisse /about accessible à tous, sans rediriger un utilisateur connecté', () => {
    expect(resolveAuthRedirect({ path: '/about', fullPath: '/about', status: 'anonymous' })).toBeNull();
    expect(resolveAuthRedirect({ path: '/about', fullPath: '/about', status: 'authenticated' })).toBeNull();
  });

  it('laisse les pages publiques aux visiteurs', () => {
    expect(resolveAuthRedirect({ path: '/login', fullPath: '/login', status: 'anonymous' })).toBeNull();
    expect(resolveAuthRedirect({ path: '/register', fullPath: '/register', status: 'unreachable' })).toBeNull();
  });
});

describe('sanitizeRedirect', () => {
  it('accepte /about comme destination', () => {
    expect(sanitizeRedirect('/about')).toBe('/about');
  });

  it('accepte un chemin interne', () => {
    expect(sanitizeRedirect('/stations/compare?ids=1,2')).toBe('/stations/compare?ids=1,2');
  });

  it.each([undefined, 42, 'https://evil.example', '//evil.example', '/\\evil.example', '/login', '/register?x=1'])(
    'refuse %s',
    (value) => {
      expect(sanitizeRedirect(value)).toBe('/');
    },
  );
});

describe('onboardingQuery', () => {
  it('transmet la page demandée avant l\'inscription', () => {
    expect(onboardingQuery('/stations/compare?ids=1,2')).toEqual({ onboarding: '1', redirect: '/stations/compare?ids=1,2' });
  });

  it('ignore une valeur absente ou multiple', () => {
    expect(onboardingQuery(undefined)).toEqual({ onboarding: '1' });
    expect(onboardingQuery(['/a', '/b'])).toEqual({ onboarding: '1' });
  });
});
