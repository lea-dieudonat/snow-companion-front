import { resolveAuthRedirect } from '@/utils/auth-guard';

/**
 * Garde globale : toutes les pages sont protégées sauf celles de `PUBLIC_ROUTES`.
 * Le token est vérifié auprès de l'API (`GET /auth/me`), pas seulement sa présence.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const userStore = useUserStore();
  const status = await userStore.fetchMe();

  const redirect = resolveAuthRedirect({
    path: to.path,
    fullPath: to.fullPath,
    redirectQuery: to.query.redirect,
    status,
  });

  if (redirect && redirect !== to.fullPath) return navigateTo(redirect);
});
