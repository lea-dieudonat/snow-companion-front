import { describe, it, expect } from 'vitest';
import { ApiNetworkError, getApiErrorKind, getApiErrorMessage } from '@/utils/api-error';

const fetchError = (statusCode?: number) =>
  Object.assign(new Error('fetch failed'), { name: 'FetchError', statusCode });

describe('getApiErrorKind', () => {
  it('reconnaît une erreur réseau (aucune réponse)', () => {
    expect(getApiErrorKind(fetchError())).toBe('network');
  });

  it.each([
    [401, 'unauthorized'],
    [403, 'unauthorized'],
    [404, 'not-found'],
    [409, 'conflict'],
    [429, 'rate-limited'],
    [400, 'client'],
    [500, 'server'],
    [503, 'server'],
  ] as const)('classe le code %i en %s', (status, kind) => {
    expect(getApiErrorKind(fetchError(status))).toBe(kind);
  });

  it('reconnaît une erreur réseau enveloppée par Nuxt (code 500 par défaut, data conservé)', () => {
    expect(getApiErrorKind(new ApiNetworkError())).toBe('network');
    expect(getApiErrorKind({ name: 'NuxtError', statusCode: 500, data: { networkError: true } })).toBe('network');
  });

  it('ne prend pas une erreur JS enveloppée par Nuxt (500 par défaut) pour une panne serveur', () => {
    expect(getApiErrorKind({ name: 'NuxtError', statusCode: 500 })).toBe('unknown');
  });

  it('reconnaît un vrai 500 enveloppé par Nuxt (corps ou statusMessage conservés)', () => {
    expect(getApiErrorKind({ name: 'NuxtError', statusCode: 500, data: { error: 'boom' } })).toBe('server');
    expect(getApiErrorKind({ name: 'NuxtError', statusCode: 502, statusMessage: 'Bad Gateway' })).toBe('server');
  });

  it('garde le code HTTP d\'une erreur enveloppée par Nuxt', () => {
    expect(getApiErrorKind({ name: 'NuxtError', statusCode: 404 })).toBe('not-found');
  });

  it('renvoie "unknown" pour une erreur qui ne vient pas de $fetch', () => {
    expect(getApiErrorKind(new Error('boom'))).toBe('unknown');
    expect(getApiErrorKind(null)).toBe('unknown');
  });
});

describe('getApiErrorMessage', () => {
  it('distingue identifiants invalides et réseau', () => {
    const overrides = { unauthorized: 'Email ou mot de passe incorrect.' };
    expect(getApiErrorMessage(fetchError(401), overrides)).toBe('Email ou mot de passe incorrect.');
    expect(getApiErrorMessage(fetchError(), overrides)).toMatch(/joindre le serveur/);
  });
});
