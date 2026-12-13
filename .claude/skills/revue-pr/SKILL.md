---
name: revue-pr
description: Revue de code d'une pull request du front Snow Companion (Nuxt 4) avant fusion, avec les règles du projet. À proposer juste après l'ouverture d'une PR, ou quand on demande une revue, avant de proposer une fusion. Argument optionnel : numéro de PR, `--comment` pour publier les remarques sur la PR.
---

# Revue de PR (front)

Revue d'une pull request de `snow-companion-front` vers `main`. Ne fusionne jamais la PR : c'est l'utilisatrice qui décide.

## Cible

- Argument = numéro de PR → cette PR. Sans argument → la PR de la branche courante (`gh pr view --json number,url`), sinon le diff `origin/main...HEAD`.
- `--comment` dans les arguments → publier les remarques en commentaires sur la PR, **après** avoir montré la liste et obtenu un oui dans le chat.

## Déroulé

1. Lancer la skill intégrée `code-review` sur la cible, niveau `high` (sauf si un autre niveau est demandé).
2. Compléter avec les règles propres au projet ci-dessous (angle « conventions ») : ne signaler qu'une règle citée précisément et la ligne qui l'enfreint.
3. Lancer les vérifications et noter le résultat de chacune (réussi / échec avec la sortie utile) :
   - `npm run lint`
   - `npx nuxt typecheck` (et non `npx vue-tsc --noEmit`, qui ne vérifie rien ici)
   - `npm run test:run`
   - `npx nuxt build` si la PR touche la configuration, les dépendances ou le rendu serveur
4. Rendre le résultat : les remarques par gravité, puis les vérifications, puis ce qui n'a pas pu être vérifié (navigateur, Safari…).

## Règles du projet à contrôler

Sources : `CLAUDE.md` du dépôt et `CLAUDE.md` racine (`../CLAUDE.md`) s'il est présent.

- Appels API uniquement via `useApi()` : jamais `fetch()` brut ni `$fetch` avec une URL complète.
- Cookie d'authentification uniquement via `useAuthCookie()`, jamais `useCookie('auth_token')` (exception connue : `composables/useAgent.ts`).
- Messages d'erreur affichés via `getApiErrorMessage(e, …)`, jamais `e.message`.
- États chargement / erreur / vide avec `AppLoader`, `AppErrorState`, `AppEmptyState`.
- Chaque page définit son titre avec `useHead({ title })`.
- Nuxt UI v4 : `USeparator` et non `UDivider`.
- Interface, commentaires et doc en **français**.
- Aucun secret dans le code ni dans la doc ; le `userId` vient toujours du JWT.
- Fichiers réservés à d'autres chantiers : `composables/useAgent.ts`, `components/planner/PlannerModal.vue`, `types/agent.types.ts` (lot 7 / RAG). Les signaler s'ils sont modifiés hors de ce chantier.
- Accessibilité (WCAG 2.1 AA sur connexion, session, trip, planner) : `aria-label`, focus, contrastes.
