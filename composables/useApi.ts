// Ces routes gèrent elles-mêmes le 401 (mauvais identifiants, vérification du token).
import { ApiNetworkError, isNetworkFailure } from '@/utils/api-error';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/me'];

export const useApi = () => {
  const config = useRuntimeConfig();
  const base = config.public.apiBase as string;
  const token = useAuthCookie();
  const nuxtApp = useNuxtApp();

  return <T>(path: string, options?: Parameters<typeof $fetch>[1]): Promise<T> => {
    const authHeaders: Record<string, string> = token.value
      ? { Authorization: `Bearer ${token.value}` }
      : {};

    return $fetch<T>(`${base}${path}`, {
      ...options,
      headers: { ...authHeaders, ...(options?.headers as Record<string, string> | undefined) },
      onResponseError: async (context) => {
        // Token expiré ou révoqué : on déconnecte et on renvoie vers la connexion.
        if (context.response.status === 401 && token.value && !AUTH_ENDPOINTS.includes(path)) {
          await nuxtApp.runWithContext(async () => {
            useUserStore().logout();
            const route = useRoute();
            await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
          });
        }
        const userHooks = options?.onResponseError;
        const hooks = Array.isArray(userHooks) ? userHooks : userHooks ? [userHooks] : [];
        for (const hook of hooks) await hook(context);
      },
    }).catch((error: unknown) => {
      throw isNetworkFailure(error) ? new ApiNetworkError(error) : error;
    });
  };
};
