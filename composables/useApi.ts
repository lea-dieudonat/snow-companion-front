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
            // Plusieurs requêtes peuvent recevoir 401 en même temps (ex. accueil) :
            // une seule redirection, pour garder la page d'origine dans `redirect`.
            // État par application (useState), pas par module : partagé entre requêtes côté serveur sinon.
            const redirecting = useState('auth-401-redirecting', () => false);
            if (redirecting.value) return;
            redirecting.value = true;
            try {
              useUserStore().logout();
              const route = useRoute();
              if (route.path !== '/login') {
                await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
              }
            } finally {
              redirecting.value = false;
            }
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
