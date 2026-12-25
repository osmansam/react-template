# Admin theming implementation plan

**Goal:** Independently theme admin pages, tables, and typography with validated scoped tokens and a professional default.

**Architecture:** A standalone `src/ui-theme` module owns types, defaults, five named presets, sanitization, resolution, CSS serialization, and React scopes. It does not import visual-engine code. React context carries resolved theme data across portals; every page resets local ancestry, while tables inherit page overrides and emit their own complete token set. Instance classes and inline cell styles remain final overrides.

**Tech stack:** Existing React, strict TypeScript, CSS custom properties, Tailwind layers, Vitest/jsdom; no new dependencies.

**Spec:** User's attached GenericTable theming request.

## Constraints and decisions

- Work only in react-template, preserving existing linkHelpers edits. The Go repository is untouched.
- Use the existing feature checkout; do not move the user's app task to another worktree or commit unrelated changes.
- Modern/default, minimal, executive, compact, and night presets. Explicit light/dark mode overrides preset mode.
- Cascade: shipped defaults, application defaults, selected named preset, explicit page overrides, explicit table overrides, instance/cell styles. A table preset replaces the inherited preset while preserving explicit page settings.
- Safe colors, bounded lengths, bounded numeric type values, literal validated font stacks, enumerated shadows; no arbitrary CSS expressions or variable injection.
- Pages scope content and header, never sidebar/global document state. Table dialogs use context inside portals.
- Preview is available only in Vite development without adding sidebar navigation.

## Review focus

- Untrusted JSON, unknown keys, prototype pollution, malformed values: drop invalid leaves while preserving valid siblings.
- Sibling tables and sibling/nested pages: independent variables, no document writes, fresh page ancestry.
- Table-owned portalled dialogs: inherit originating tokens.
- Typography utility overrides: low-specificity component rules precede utilities; no typography inline defaults.
- Existing activation, selection, sort, drag, collapse, filter, Excel, and pagination behavior: mounted interaction tests plus existing regression suite.

## Tasks

- [x] 1. Theme core: add `src/ui-theme/{types,defaults,presets,validation,resolver,css,index}.ts`; test deep merge, all presets, modes/densities, safe/invalid values, immutability and contrast in `theme.test.ts`.
- [x] 2. Scopes/config: add `ThemeScope.tsx` and `theme.css`; optional theme fields in page/layout/table props; pass through config reader and paginated/unpaginated/tab pages; wrap DynamicPageRenderer with page scope. Mounted tests verify independent scopes, global defaults, portals and config placements.
- [x] 3. Table/typography: refactor GenericTable, genericTable components, FilterPanel, ColumnActiveModal, checkbox/actions and table.css to tokens. Replace typography hardcoded defaults with reusable role classes. Preserve overrides, add semantic sort/menu controls, labeled checkboxes and pagination, keyboard focus, empty state and reduced motion.
- [x] 4. Preview/docs: add dev-only preset preview with typography and two independent tables; document page/table/type configs and backend/editor follow-up.
- [x] 5. Verify: run focused tests, full `yarn test`, `yarn lint`, `yarn build`, `yarn check:bundle`, coverage and browser review. Fix regressions; report any pre-existing blockers accurately.

## Progress

Initial inspection complete. Existing table has hidden overflowing wrappers, duplicate search IDs, invalid nested th from outsideSort, and checkbox click handling that can fire twice. Preserve behavior while correcting semantics in touched controls.


Final verification: `yarn test` passed (280 files, 1,599 runtime/typecheck entries), `yarn test:coverage` passed (56.33% lines/statements, 76.57% branches, 62.82% functions), `yarn lint`, `yarn build`, and `yarn check:bundle` passed. Desktop and mobile Playwright gallery checks passed. The gallery is absent from the production manifest. No coverage or bundle limits were changed.

Independent review identified ancestor behavioral selector leakage, child-portal dismissal, menu focus restoration, and external-sort labeling. Each was reproduced and corrected with regression coverage. Browser checks also caught Tailwind pruning dynamically assembled scope class names; explicit literal names now keep the scoped CSS in production. Month/year filtering consumes tokens. Body typography keeps heading/table scales independent. Existing linkHelpers changes remain untouched. No backend files, commits, merges, pushes, or deployment changes were made.
