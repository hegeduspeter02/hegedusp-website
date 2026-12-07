# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm start` — dev server (`ng serve`, port 4200). `docker compose up` runs the same inside a Node 24 container.
- `npm run build` — production build to `dist/hegedusp-website/browser` (Firebase Hosting serves this, SPA rewrite to `index.html`).
- `npm test` — `ng test` (Vitest + jsdom). Single file: `npx ng test --include='src/app/shared/race/race.service.spec.ts'`.
- `npm run check` / `format` / `lint` — Biome (`biome.json`), all run with `--write`, so they modify files. There is no ESLint/Prettier.
- `npm run i18n:extract` — extract Transloco keys into `public/assets/i18n/{en,hu}.json`; `i18n:find` lists missing/unused keys.

## Architecture

Angular 22 standalone-component app (no NgModules), zoneless-style signals, PrimeNG UI + Tailwind 4, Transloco i18n, Firebase (AngularFire) backend. Components are split into `.ts`/`.html` (`.css` only where needed) and each has a colocated `.spec.ts`.

- **Public site**: `Home` (hero, portfolio sections such as `portfolio/chip-timing`, footer, sidebar, language switcher).
- **Admin area** (`/admin/dashboard`, lazy-loaded): CRUD for races and race types in `src/app/admin/`. Shared building blocks live in `admin/shared/` (`form-dialog`, `table-card`, `row-actions`, `field-row`, `field-errors`); list + form component pairs per entity (`race-list`/`race-form`). Forms use Angular Signal Forms (`@angular/forms/signals`; `p-invalid` class configured globally in `app.config.ts`), with validation in `shared/race/validation.ts`.
- **Data layer** (`src/app/shared/`): Firestore-backed `@Injectable` services (`RaceService`, `RaceTypeService`) expose a live collection as a signal via `collectionSignal()` (`shared/firestore.ts`; empty on error) and mutation methods that trim input and set `createdAt`/`updatedAt` with `serverTimestamp()`. Firestore `Timestamp`s are converted to `Date` in the service, so domain types (`Race`) use `Date`.
- **Auth**: single-admin model. Google popup login (`auth/auth.service.ts`); access is allowed only if `uid === environment.allowedUid` (`isAllowedUid`). `authGuard` / `guestGuard` in `auth/auth.guard.ts` gate routes. The same UID is hard-coded in `firestore.rules` (public read, writes only for that UID) — change both together.
- **i18n**: Transloco with `en` and `hu` (default `hu`); JSON files in `public/assets/i18n`, loaded over HTTP (`app/transloco/`). Language list comes from the `Language` enum in `utils/enums.ts`; `transloco.config.ts` must stay consistent with it. Tests use `translocoTesting()` from `src/testing/transloco.ts`.
- **Config**: `src/app/app.config.ts` wires router, PrimeNG theme (`primeng/mypreset.ts`, dark mode via `.app-dark` class), Transloco, Firebase app/auth/analytics/firestore. Firebase and PrimeNG config live in the committed `src/environments/environment.ts`.
- Shared UI helpers: `ToastService` and `ConfirmService` wrap PrimeNG's message/confirmation services (translation-key based).
