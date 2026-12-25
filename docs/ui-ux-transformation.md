# AutoTable — Comprehensive UI/UX Transformation Checklist

Tracks the systematic redesign across `tenantPanel` and `react-template` (with `autotable-Go` persistence support). Implementation details and evidence for the Console side live in [`tenantPanel/docs/UI_UX_TRANSFORMATION.md`](../../tenantPanel/docs/UI_UX_TRANSFORMATION.md).

## Phase 1 — Design System & Theme Architecture
- [x] Scoped admin UI theme token system (`--ui-page-*`, `--ui-table-*`, `--ui-type-*`) with 5 presets (`modern`, `minimal`, `executive`, `compact`, `night`), Light/Dark/System modes, and WCAG AA contrast checks.
- [x] Shared pure theme contract mirrored in `tenantPanel/src/utils/uiTheme` with 1-click visual preset cards, segmented mode/density/radius controls, accent swatches, and live preview.
- [x] Unified button shapes, modal surfaces, dark mode polish, borderless row actions, right-aligned minimal pagination, and sleek range/select/text filter controls in `react-template`.
- [x] Go backend persistence & update/clear (`$unset`) support for `PageModel.Theme` and `TableComponentConfig.Theme`.

## Phase 2 — `tenantPanel` Application Shell & Navigation
- [x] Add global **Command Palette (`⌘K` / `Ctrl+K`)** for instant navigation and workspace actions (`src/common/CommandPalette.tsx`).
- [x] Redesign `WorkspaceLayout` with a persistent desktop & mobile **Top Workspace Header** (contextual breadcrumbs: Tenant / Project / Section + `⌘K` search trigger) (`src/common/WorkspaceTopBar.tsx`).
- [x] Reorganize `Sidebar` into intent-based groups (**Workspace**, **Build**, **Configure**, **Administration**) with clear active states and collapsible rail support (`src/common/Sidebar.tsx`).

## Phase 3 — `tenantPanel` Core Screens & Editors
- [x] **Page Editor & Edit Component Modal**: Reorganized from double-stacked tabs into a unified full-height split workspace with grouped navigation rail, live count/status badges, richer canvas cards, unified "+ Add" buttons, and helpful empty states.
- [x] **Dashboard / Project Overview**: Operational resource directory with real loaded counts, permission-aware destinations, and separate loading/error/zero states.
- [x] **Collections / Schema Management (`CollectionsPage` / `ContainersSection`)**: Dedicated `/collections/:collectionId` workspace, restored project `PageHeader` with slug/status/role context, searchable collection rail, URL-selected sections, and retained modal compatibility.
- [x] **Integrations, Domains, Members, Localization, Settings**: Administrative workspaces aligned on shared headers, searchable directories, contextual inspection, recovery states, and responsive layouts.

## Phase 4 — `react-template` Business Runtime Shell & Screens
- [x] **Runtime Header (`Header.tsx`) & `DynamicPageRenderer`**: Theme-aware header with current page breadcrumb context and integrated personal `ThemeSwitcher`.
- [x] **Runtime Sidebar (`Sidebar.tsx`)**: Shared light shell tokens with `--brand-primary` accents, workspace identity (`tenant / project`), semantic `<nav aria-label="Primary navigation">`, `aria-current="page"` active route/tab state, `aria-expanded` groups, keyboard-accessible focus styles, collapsed icon rail with explicit search expansion, and accessible logout/controls.
- [x] **Authentication (`Login.tsx`)**: Split workspace sign-in/register layout, responsive context panel, configurable-field rendering, pending-state locking, autofill metadata, inline server errors with focused `role="alert"`, retryable configuration failure state, `role="status"` loading state, Google popup fallback, and optional registration-field compatibility.
- [x] **Modals & Forms (`GenericAddEditPanel`, `ExportModal`, `ConfirmationDialog`, `ImageModal`)**: Unified surfaces, neutral cancel actions, clean dividers, and verified open/close/export/recovery behavior across runtime browser tests.
- [x] **Runtime loading/error states**: Session-check retry, route loading status, runtime error-boundary recovery, and unconfigured-state handling retained and browser-tested.

## Phase 5 — Verification
- [x] Run unit, mounted, and architecture boundary tests across `tenantPanel`, `react-template`, and `autotable-Go`.
- [x] Run strict `tsc --noEmit`, ESLint, production `vite build`, and bundle budget checks.
- [x] Browser verification through Playwright (runtime desktop 1280 / mobile 390; theme gallery desktop 1440 / mobile 390).

## Verification snapshot — December 22, 2026

- `react-template` (Studio): `yarn test` passed — **286 files / 1,619 tests**, no type errors. Includes new Login state tests (`src/pages/Login.states.test.ts`, 4 tests) and Sidebar shell tests (`src/common/Sidebar.shell.test.ts`, 2 tests).
- `react-template`: `yarn lint`, `yarn build`, and `yarn check:bundle` passed. Entry 530,686 raw / 177,200 gzip; login 546,744 raw / 183,670 gzip; tables 1,686,198 raw / 489,634 gzip; visual 2,313,859 raw / 649,705 gzip; spreadsheet export 2,184,059 raw / 652,022 gzip.
- `react-template`: `yarn test:e2e` passed — **10 passed** across desktop and mobile production runtime journeys. `yarn playwright test --config playwright.ui-theme.config.ts` passed — **2 passed**; stale gallery expectations were aligned to the already-shipped neutral palette (white canvas, `#18181b` ink accent, 12px/uppercase table headers, `#eef2ff` selection) while retaining scoping, interaction, override, focus, dark-mode, and reduced-motion assertions.
- `tenantPanel` (Console): `yarn test` passed — **205 files / 1,277 tests**, no type errors. `yarn build` and `yarn check:bundle` passed (largest gzip chunk 203,836 bytes / 250,000; total gzip 8,398,183 bytes). `yarn lint` still reports 11 pre-existing findings outside frontend source (4 in the unchanged generated `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`, plus 7 in untracked demo scripts `scripts/distribution-demo/`, `scripts/excel-showcase/`, `scripts/tutoring-demo/`); the runtime shell changes introduced no new findings.
- No commits, pushes, merges, or deployments were made. Preserve the existing uncommitted work in all repositories.
