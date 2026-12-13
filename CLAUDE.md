# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
nuxt dev          # Start dev server (http://localhost:3000)
nuxt build        # Production build
nuxt generate     # Static site generation
nuxt preview      # Preview production build
nuxt prepare      # Generate Nuxt types (run after install)
npm run lint          # ESLint (Vue + TypeScript rules)
npm run lint:fix      # ESLint with auto-fix
npm run test          # Vitest in watch mode
npm run test:run      # Vitest single run (for CI)
npx nuxt typecheck    # Vérification des types (vue-tsc -b). `npx vue-tsc --noEmit` seul ne vérifie rien : le tsconfig racine n'a que des références
```

## Architecture

**Stack:** Nuxt 4 + Vue 3 + TypeScript (strict) + @nuxt/ui + Tailwind CSS v4 + Pinia

**Backend:** REST API at `http://localhost:3001/api` (configurable via `API_BASE` env var).

### Key directories

- [pages/](pages/) — File-based routing. `index.vue` is the dashboard. Dynamic routes use `[id].vue` convention.
- [components/app/](components/app/) — Briques partagées : `AppPageHeader`, `AppLoader`, `AppEmptyState`, `AppErrorState` (alerte + bouton Réessayer si le parent écoute `@retry`), `RangeFilter`. À utiliser pour tout état chargement / erreur / vide.
- [error.vue](error.vue) — Page 404 / 500. Chaque page définit son titre avec `useHead({ title })` (modèle `%s · Snow Companion` dans `app.vue`).
- [composables/](composables/) — API composables (`useStations`, `useWeather`), orchestration (`useTrips`), dashboard logic (`useDashboard`), and SSE agent (`useAgent`). Pages/components stay thin.
- [middleware/](middleware/) — Gardes de navigation. `auth.global.ts` protège toutes les pages sauf `PUBLIC_ROUTES`.
- [stores/](stores/) — Pinia stores for shared state: `useUserStore`, `useFavoritesStore`, `useSessionsStore`.
- [types/](types/) — TypeScript interfaces (`Station`, `Session`, `StationFilters`, `AgentChatMessage`, etc.)
- [utils/](utils/) — Pure helper functions (formatting, config lookups).
- [constants/](constants/) — Static data (e.g. ride condition options).
- [assets/css/main.css](assets/css/main.css) — Tailwind v4 `@theme` block with the custom Alpine color palette (Ice, Forest, Mountain, Powder, Ember, Snow) and reusable utility classes.

### Data fetching

All API calls go through `useApi()` ([composables/useApi.ts](composables/useApi.ts)), which wraps `$fetch` with the runtime config base URL. Never use raw `fetch()` or call `$fetch` directly with a full URL — always go through `useApi`.

```ts
const api = useApi()
const data = await api<Station[]>('/stations')
```

### Authentication

Authentification par JWT. Le token est stocké dans un cookie (`auth_token`) via `useAuthCookie()` ([composables/useAuthCookie.ts](composables/useAuthCookie.ts)) : `secure` en https (suit le protocole de la page), `sameSite: 'lax'`, `maxAge` de 7 jours (aligné sur `JWT_EXPIRES_IN` du backend). Toujours passer par `useAuthCookie()`, jamais `useCookie('auth_token')`, pour garder les mêmes options. Exception connue : `composables/useAgent.ts` (lecture seule), à migrer au lot 7.

- `useUserStore` ([stores/user.ts](stores/user.ts)) — holds `token`, `currentUser`, `isAuthenticated`, `userId`. Exposes `login()`, `register()`, `logout()`, `fetchMe()`.
- `fetchMe()` appelle `GET /auth/me` (un seul appel, les appels simultanés sont mutualisés) et renvoie `'authenticated' | 'anonymous' | 'unreachable'`. 401/403/404 → déconnexion ; erreur réseau ou serveur → token conservé. Il est rappelé quand l'utilisateur manque (accueil, création de session).
- `useApi()` automatically injects `Authorization: Bearer <token>` on every request when a token is present.
- `middleware/auth.global.ts` — garde globale, logique dans [utils/auth-guard.ts](utils/auth-guard.ts) (testée). Page protégée sans session valide → `/login?redirect=…` ; page visiteur (`GUEST_ROUTES` : `/login`, `/register`) avec une session valide → page demandée ou `/` ; page publique (`/about`) → toujours accessible ; API injoignable → navigation autorisée, la page affiche son état d'erreur.
- `useApi()` — un 401 sur toute route sauf `/auth/login|register|me` déconnecte et redirige vers `/login` (une seule redirection pour des 401 simultanés). Une requête sans réponse HTTP lève `ApiNetworkError`.
- Erreurs : utiliser `getApiErrorMessage(e, overrides)` ([utils/api-error.ts](utils/api-error.ts)) pour les messages affichés, jamais `e.message` (texte brut de `$fetch`). Il distingue erreur réseau et erreur HTTP, même à travers `useAsyncData`.
- Onboarding après inscription : `/profile?onboarding=1` (profil rider) → `/sessions/add-session?onboarding=1` (première session) → page demandée avant l'inscription (`redirect`) ou `/`.
- Public pages (`/login`, `/register`) use `definePageMeta({ layout: false })` to bypass the default layout.

### State management

Shared state lives in Pinia stores (auto-imported from `stores/`):
- `useUserStore` — authenticated user + JWT token management
- `useFavoritesStore` — favorite stations, synced with the API
- `useSessionsStore` — ride sessions, synced with the API

Composables like `useStations` and `useWeather` are stateless API wrappers — they return async functions only, no refs. `useTrips` orchestrates `useStations` + `useFavoritesStore` for the trips page. `useDashboard` computes all dashboard stats (sessions, top station, top condition, chart data) from the sessions store.

`useAgent` manages the SSE lifecycle for the AI agent (`components/planner/PlannerModal.vue`, mounted in `layouts/default.vue`): it POSTs to `/api/agent/chat` and reads the streaming response via the Fetch `ReadableStream` API (not `EventSource`, which doesn't support POST). It parses `event: token`, `event: tool_call`, `event: done`, and `event: error` events line by line.

### Styling conventions

- Tailwind utility classes everywhere; avoid inline styles.
- Custom semantic classes (`.heading-page`, `.heading-card`, etc.) are defined in `main.css` — use them instead of repeating Tailwind combinations.
- Color tokens come from the Alpine theme: `primary` (ice), `secondary` (forest), `warning` (powder), `error` (ember), `neutral` (mountain).
- Dark mode is class-based via `useColorMode()`.

### Testing

Tests live in [tests/](tests/) mirroring the source structure (`stores/`, `utils/`). Uses Vitest + `@nuxt/test-utils` with the `nuxt` environment.

Pattern for store tests:
- Mock `useApi` with `vi.mock('@/composables/useApi', () => ({ useApi: () => mockApi }))`
- Mock dependent stores (e.g. `useUserStore`) the same way
- Call `setActivePinia(createPinia())` in `beforeEach`

Run a single test file:
```bash
npx vitest run tests/stores/user.test.ts
```

### CI

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs on every push: type-check → lint → test → build.

### Language

UI labels, comments, and strings are in **French**.
