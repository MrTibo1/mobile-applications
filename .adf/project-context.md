# Project Context

Status: initial draft from workspace scan. Items marked *(to confirm)* are inferred, not verified. Jira/Confluence intake skipped (manual intake).

## Business context

- **Product:** House Manager, a household-management app for people who share a home. Live web build: https://mobile-applications-zeta.vercel.app (see `README.md`).
- **Target users:** anyone who wants a simple app to track common household things: chores, shopping, kitchen/storage stock, and who owes money.
- **Competitors named in README:** KitchenPal, Google Keep Notes.
- **Origin:** built from the UCLL mobile starter (`ucll-mobile-starter` package name), so it is likely a course project *(to confirm)*.

## Functional context

Roadmap from `README.md`, updated 2026-12-31:

| Area | Status |
|---|---|
| To-do: one-time tasks | Done |
| To-do: assigned tasks | Done (leaving a household with assigned tasks is untested) |
| To-do: repeating tasks | Done (work item `repeating-tasks`) |
| Shopping lists | Done |
| Shopping lists: link to stock items | Done |
| Stock management (barcode scanning) | Done |
| Payment management (who owes whom) | Open, postponed by the user on 2026-12-31 |
| Nice to have: reminders, receipt scanning | Open |

Implemented features, seen in code:
- Email/password sign-in and registration (`app/login.tsx`, `app/register.tsx`).
- Households: owner, members, invitations, an "receive invites" preference (`app/(app)/household.tsx`, `src/components/household/`).
- Tasks with deadlines, assignees, daily/weekly/monthly repeats, filters, a summary with overdue tasks, and bulk delete of completed tasks (`src/hooks/useTasksController.ts`, `src/components/tasks/`).
- Shopping lists whose items can be deleted or moved to stock (`app/(app)/shopping*.tsx`, `src/components/shopping/`).
- Stock with quantities, storage locations and barcode scanning with flash (`app/(app)/stock*`, `src/components/stock/`).
- Settings: username, account details and invitations (`app/(app)/settings.tsx`, `src/components/profile/`).

A demo account exists for the live site (credentials in `README.md`).

## Technical context

### Stack
- **Framework:** Expo SDK 58 with React Native 0.88, React 19.3, New Architecture enabled (`newArchEnabled`).
- **Language:** TypeScript 6, `strict` on, `noUnusedLocals` and `noUnusedParameters` on. Path alias `@/*` maps to `./src/*` (relative imports are also used).
- **Routing:** `expo-router` (file-based, typed routes). Routes in `app/`: `login`, `register`, and an authenticated group `(app)` with `index`, `tasks`, `shopping` (+ `[id]`), `stock` (+ `[id]`, `new`, `scan`, `locations`), `settings`, `household`.
- **State:** `zustand` for auth (`src/state/useAuthStore.ts`); React context for the household shell (`src/state/HouseholdShellContext.tsx`).
- **Backend:** Supabase (`@supabase/supabase-js`). Client in `src/services/supabaseClient.ts`, generated types in `src/services/database.types.ts`, SQL in `supabase/migrations/`.
- **Platforms:** Android, iOS, and web (Metro bundler, static output). Package id `com.anonymous.ucllmobilestarter`, URL scheme `ucllstarter`.

### Architecture
Layered, with each layer in its own folder under `src/`:
- `app/`: screens and layouts (expo-router).
- `src/hooks/`: screen controllers (`useTasksController`, `useShoppingListController`, `useHouseholdOverviewController`, `useNetworkStatus`). They hold screen logic, call services, and read/write the offline cache.
- `src/services/`: data access, one file per domain (`authService`, `householdService`, `taskService`, `shoppingService`, `stockService`, `storageLocationService`, `profileService`), plus `offlineCache.ts` (AsyncStorage snapshots under prefix `household-manager:offline:`).
- `src/state/`: global state (zustand store, context).
- `src/components/`: `primitives/` (design-system building blocks with Storybook stories), `common/`, and feature folders `tasks/`, `shopping/`, `household/`.
- `src/types/`: shared types (`User`).

Shared building blocks (use these before writing new ones):
- `useHouseholdData`: loads data for a page and keeps the offline copy.
- `useOnlineAction`: runs a save with busy state, error message and offline check.
- `useOptimisticChanges`: shows a list change at once and restores it when saving fails.
- `useNewEntryDraft`: the "new entry" row at the end of a list.
- `profileService`: the only place that decides what a member is called.
- `Dialog`, `ConfirmDialog`, `PageHeading`, `src/theme/colors.ts`: shared look.

### Development conventions
- **No styling in pages:** files under `app/` only put components together; all styling (`StyleSheet`, `style` props, colour values) happens in components under `src/components/`. The rules are kept in `CLAUDE.md`.

### Environment and configuration
- Supabase settings come from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (template in `.env.example`; real values in the git-ignored `.env`). Never store real values in this file.
- `/android/` is git-ignored (generated by `expo prebuild`).

### Build, run and deploy
- Dev: `npm start` (`expo start`), `npm run web`, `npm run tunnel`.
- Web deploy: Vercel, `expo export -p web` into `dist/` with an SPA rewrite to `/` (`vercel.json`). The `gh-pages` dev dependency is unused for deployment.
- Native builds: EAS (`eas.json`) with profiles `dev` (Android APK, versionName 0.0.1), `development` (dev client, internal), `preview` (internal, iOS simulator), `production`.
- Local Android builds: done in WSL. Building on Windows fails because CMake/ninja hit the 260-character path limit in native modules.

### Testing and quality
- **E2E:** Cypress against `http://localhost:8081` (`cypress/e2e/login.cy.ts`; scripts `cypress:open`, `cypress:run`).
- **Component docs:** Storybook 10 with `@storybook/react-vite` (`npm run storybook`, port 6006) for the primitives.
- **Unit tests:** none, by decision. Quality relies on Cypress and manual testing.
- **CI:** no workflows under `.github/` (only ADF agent and skill files).

## Dependencies worth knowing
`@supabase/supabase-js`, `@react-native-async-storage/async-storage`, `expo-router`, `zustand`, `react-native-screens`, `react-native-safe-area-context`, `react-native-url-polyfill`, `react-native-web`, `@expo/vector-icons`.

## Security and data
- Auth and data access go through Supabase; only the public anon/publishable key is used client-side, so access control relies on row-level security in the database. `supabase/migrations/` holds the changes since 2026-12-23, not the full original schema. Names are visible only to members of the same household.
- A demo account with a known password is published in `README.md` (intentional for demos).

## Decisions (from user)
- **Web deploy target:** Vercel. The `gh-pages` dev dependency is not the deploy path.
- **Next roadmap item:** payment management, postponed by the user on 2026-12-31. Assigned tasks, stock management and repeating tasks are built.
- **Testing approach:** Cypress end-to-end plus manual testing. No unit test layer is wanted.
- **Deadline:** final app submission on 2027-01-01 (about 9 days from 2026-12-23). Required scope beyond "the final app" not yet given.
