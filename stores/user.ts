import type { AuthUser, AuthResponse, LoginInput, RegisterInput } from '~/types/auth.types';
import type { SessionStatus } from '@/utils/auth-guard';
import { getApiErrorKind } from '@/utils/api-error';

export const useUserStore = defineStore('user', () => {
  const api = useApi();
  const token = useAuthCookie();
  const currentUser = ref<AuthUser | null>(null);

  const isAuthenticated = computed(() => !!token.value && !!currentUser.value);
  const userId = computed(() => currentUser.value?.id ?? null);

  async function login(input: LoginInput) {
    const { token: jwt, user } = await api<AuthResponse>('/auth/login', {
      method: 'POST',
      body: input,
    });
    token.value = jwt;
    currentUser.value = user;
  }

  async function register(input: RegisterInput) {
    const { token: jwt, user } = await api<AuthResponse>('/auth/register', {
      method: 'POST',
      body: input,
    });
    token.value = jwt;
    currentUser.value = user;
  }

  // Vérification en cours, partagée pour éviter des appels /auth/me en double.
  let pendingCheck: Promise<SessionStatus> | null = null;

  /**
   * Vérifie le token auprès de l'API et restaure `currentUser`.
   * - `authenticated` : token valide
   * - `anonymous` : pas de token, ou token refusé (401/403/404) → déconnexion
   * - `unreachable` : API injoignable ou en erreur, le token est conservé
   */
  async function fetchMe(): Promise<SessionStatus> {
    if (!token.value) return 'anonymous';
    if (currentUser.value) return 'authenticated';
    if (pendingCheck) return pendingCheck;

    pendingCheck = (async (): Promise<SessionStatus> => {
      try {
        const { user } = await api<{ user: AuthUser }>('/auth/me');
        currentUser.value = user;
        return 'authenticated';
      } catch (error) {
        const kind = getApiErrorKind(error);
        if (kind === 'unauthorized' || kind === 'not-found') {
          logout();
          return 'anonymous';
        }
        return 'unreachable';
      } finally {
        pendingCheck = null;
      }
    })();
    return pendingCheck;
  }

  function logout() {
    token.value = null;
    currentUser.value = null;
  }

  return { token, currentUser, isAuthenticated, userId, login, register, logout, fetchMe };
});
