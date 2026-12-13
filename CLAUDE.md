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
npx nuxt typecheck    # Type-check (vue-tsc -b). `npx vue-tsc --noEmit` alone checks nothing: root tsconfig only has references
```

## Architecture

**Stack:** Nuxt 4 + Vue 3 + TypeScript (strict) + @nuxt/ui + Tailwind CSS v4 + Pinia

**Backend:** REST API at `http://localhost:3001/api` (configurable via `API_BASE` env var).

### Key directories

- [pages/](pages/) — File-based routing. `index.vue` is the dashboard. Dynamic routes use `[id].vue` convention.
- [components/app/](components/app/) — Shared layout primitives: `AppPageHeader`, `AppLoader`, `AppEmptyState`, `AppErrorState` (alert + optional retry), `RangeFilter`. Use them for every loading / error / empty state.
- [error.vue](error.vue) — 404 / 500 page. Every page sets its title with `useHead({ title })` (template `%s · Snow Companion` in `app.vue`).
- [composables/](composables/) — API composables (`useStations`, `useWeather`), orchestration (`useTrips`), dashboard logic (`useDashboard`), and SSE agent (`useAgent`). Pages/components stay thin.
- [middleware/](middleware/) — Route guards. `auth.global.ts` protects every page except `PUBLIC_ROUTES`.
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

JWT-based auth. The token is stored in a cookie (`auth_token`) via `useAuthCookie()` ([composables/useAuthCookie.ts](composables/useAuthCookie.ts)): `secure` (except in dev), `sameSite: 'lax'`, `maxAge` 7 days (aligned with the backend `JWT_EXPIRES_IN`). Always use `useAuthCookie()`, never `useCookie('auth_token')`, so the options stay identical.

- `useUserStore` ([stores/user.ts](stores/user.ts)) — holds `token`, `currentUser`, `isAuthenticated`, `userId`. Exposes `login()`, `register()`, `logout()`, `fetchMe()`.
- `fetchMe()` calls `GET /auth/me` (once, concurrent calls are shared) and returns `'authenticated' | 'anonymous' | 'unreachable'`. 401/403/404 → logout; network/server error → token kept.
- `useApi()` automatically injects `Authorization: Bearer <token>` on every request when a token is present.
- `middleware/auth.global.ts` — global guard, logic in [utils/auth-guard.ts](utils/auth-guard.ts) (tested). Protected page without a valid session → `/login?redirect=…`; `/login` or `/register` with a valid session → redirect target or `/`; API unreachable → navigation allowed, the page shows its error state.
- `useApi()` — a 401 on any endpoint except `/auth/login|register|me` logs out and redirects to `/login`. A request with no HTTP response throws `ApiNetworkError`.
- Errors: use `getApiErrorMessage(e, overrides)` ([utils/api-error.ts](utils/api-error.ts)) for user-facing messages, never `e.message` (raw `$fetch` text). It tells network errors apart from HTTP ones, even through `useAsyncData`.
- Onboarding after register: `/profile?onboarding=1` (rider profile) → `/sessions/add-session?onboarding=1` (first session) → `/`.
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
