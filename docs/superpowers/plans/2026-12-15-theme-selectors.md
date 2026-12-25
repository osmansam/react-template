# Theme selectors across runtime and tenant editor

Goal: Make runtime page/table themes selectable in tenantPanel, with ozmishow-style Light/Dark/System support and scoped personal runtime choices.

Architecture: Preserve the existing admin token contract. Extend its mode to system with an explicit resolved palette. Copy the pure theme contract/resolver/validation/catalog into tenantPanel (no cross-repository runtime imports). Add page/table appearance editors and a local token preview. Page/table save cleaners and editor dirty tracking preserve themes. Runtime personal preferences are optional and keyed by tenant/project/page, with no document-level CSS changes. Ozmishow is reference-only.

Tasks:
- [x] Add shared preset/font catalogs and pure system-mode resolution; unit tests cover inheritance and validation.
- [x] Add scoped runtime preset/mode preferences, switcher, matchMedia updates and blocked-storage fallback; mounted tests cover scope isolation.
- [x] Add tenantPanel theme editor, preview, page settings and table Appearance tab; tests cover changes, reset, cleaning, save payloads and reopening.
- [x] Add narrow Go page/table theme persistence and round-trip/update-clear tests.
- [x] Run tests, lint, builds and bundle checks for changed apps; review the independent scopes and persistence paths.

Constraints: Preserve all previous work, including linkHelpers edits. No production writes, pushes, merges or deploys. Do not change ozmishow. Existing Go no-edit constraint remains until explicit user authorization arrives. Defaults and table instances remain independent. No new dependencies.
