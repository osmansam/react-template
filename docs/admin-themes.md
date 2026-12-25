# Admin page, table, and typography themes

Admin themes live in `src/ui-theme`. They use scoped `--ui-page-*`, `--ui-table-*`, and `--ui-type-*` variables and never write variables or mode flags onto `html` or `body`. Visual-builder `--theme-*` tokens remain independent.

The default `modern` appearance applies automatically to GenericTable. No existing table props are required to change. Search, sorting, bulk selection, active-record outputs, reorder, nesting, import/export, filters, column visibility, and pagination retain their existing data/state APIs.

## Configuration

```ts
import type { PageModel } from "../src/types/page";

const page: PageModel = {
  name: "Accounts",
  theme: {
    preset: "modern",
    mode: "light",
    page: {
      canvas: "#f6f8fb",
      accent: "#115e59",
      padding: "1.5rem",
      sectionGap: "2rem",
      maxWidth: "96rem",
    },
    typography: {
      heading: { fontFamily: "Georgia, serif" },
      body: { fontFamily: "Inter, system-ui, sans-serif" },
      h1: { fontSize: "2rem", fontWeight: 600 },
    },
    table: { cellPaddingX: "1rem" },
  },
  sections: [{
    type: "component",
    component: {
      id: "accounts", type: "table",
      dataBinding: { kind: "schema", schemaName: "accounts" },
      table: {
        theme: {
          preset: "compact",
          density: "comfortable",
          table: { radius: "0.5rem", zebra: true, stickyHeader: true },
          typography: {
            tableHeader: { fontSize: "0.8125rem", fontWeight: 600, textTransform: "none" },
            tableCell: { fontSize: "0.875rem", lineHeight: 1.5 },
          },
        },
      },
    },
  }],
};
```

Table themes can arrive through `component.table.theme`, `component.props.theme`, or `component.props.table.theme`. `getTableConfig` keeps its existing precedence: explicit `component.table` wins over `props.table`, which wins over direct `props`. A theme-only props object is recognized. The page adapters pass the resolved config through paginated, unpaginated, and tabbed tables. A tab may also supply an optional `theme` or inherit GenericTabPage's optional `theme` prop; its `tableConfig.theme` wins.

For static pages or individually rendered tables:

```tsx
import { PageThemeScope, UIThemeProvider } from "./ui-theme";

<UIThemeProvider theme={{ table: { radius: "1rem" } }}>
  <PageThemeScope theme={{ preset: "minimal", page: { accent: "#115e59" } }}>
    <H1>Accounts</H1>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <GenericTable {...leftProps} theme={{ preset: "executive" }} />
      <GenericTable {...rightProps} theme={{ preset: "night" }} />
    </div>
  </PageThemeScope>
</UIThemeProvider>
```

The provider is optional and provides application defaults without creating a DOM wrapper. Each PageThemeScope starts fresh from application defaults; it never inherits a previous/nested page's settings. Each table emits its own complete token set. `useUITheme()` exposes the resolved theme and returns null outside a scope. `ThemePortalScope` can be placed **inside** a `createPortal` target to preserve tokens for custom dialogs. Built-in table popovers, image/export dialogs, add/edit dialogs, and filter calendars carry their originating context across portals.

## Cascade and presets

Resolution is immutable: shipped defaults → application defaults → selected preset → explicit page overrides → explicit table overrides → instance styles. The nearest valid preset selects a base; a table preset replaces the inherited page preset, while explicit page overrides still apply. Page accent/foreground propagate to table controls unless the table explicitly overrides them. A table or page can explicitly choose light/dark independently of its preset.

| Preset | Appearance |
| --- | --- |
| `modern` (default) | Slate typography, restrained blue accent, softly separated header and footer |
| `minimal` | Flat surfaces, smaller corners, white header and footer |
| `executive` | Warm canvas, serif headings, green accent, subtle striping |
| `compact` | Dense rows, smaller table type, flat card and striping |
| `night` | Dark navy surfaces and light text with a high-contrast accent |

Densities are `compact`, `comfortable`, and `spacious`. Each establishes row/header padding and control/toolbar dimensions; explicit token overrides at that layer win.

Typography roles are `body`, `heading`, `tableHeader`, `tableCell`, `mono`, `h1`–`h6`, `p1`, `p2`, `caption`, `subtitle1`, `subtitle2`, and `overline`. Each supports `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, and `textTransform`. Body settings apply to P1; its family also supplies the other paragraph variants. Heading settings supply H1–H6, with individual roles taking precedence. Table roles and mono remain independent. These components use CSS component-layer defaults, so per-instance utility classes and inline styles win:

```tsx
<H1 className="text-sm font-normal">Instance override</H1>
<P1 style={{ fontSize: "22px" }}>Inline override</P1>
```

`PageTokens` and `TableTokens` in `src/ui-theme/types.ts` are the complete token reference. Page surfaces can opt into `ui-page-surface`; canvas, header, content width/padding, and section spacing are applied by DynamicPageRenderer. Arbitrary custom content and visual-builder blocks retain their own styling. Table tokens cover row states, headers, controls, toolbar/search, menus, footers, nested rows, empty state, scrollbars, and owned filters/dialogs. Set `stickyHeader: false` or `sortStyle: "outlined"` for alternate header behavior.

## Validation

`sanitizeUITheme(unknown)` returns a safe partial config plus validation issues. The resolver accepts unknown persisted JSON and drops invalid leaves, preserving valid siblings and inherited defaults. Unknown keys and presets, arrays, exotic prototypes, unsupported enums, malformed colors, unbounded sizes, CSS declarations, URLs, `var()`, `calc()`, escapes, and arbitrary shadow expressions are rejected. Colors use literal HEX/RGB/RGBA/HSL/HSLA forms; font stacks use literal names; lengths use bounded px/rem/em/%/vh/vw values; shadows are `none`, `subtle`, or `elevated`. Only known token names are serialized into React style properties.

All shipped presets have automated WCAG AA text-contrast checks in light and dark mode, plus control/focus contrast checks. Custom color combinations must be checked by their author. Focus outlines and reduced-motion support are scoped to the admin UI.

## Preview and verification

Run `yarn start`, then open `/__dev/ui-themes`. This development-only gallery shows five presets, typography variations, an empty state, and independent tables side by side. It bypasses App authentication/data loading and never adds a navigation entry. The gallery module is removed from production builds.

- `yarn test` — unit and mounted jsdom coverage, including theme resolution/scoping and table interaction regressions.
- `yarn test:coverage` — existing coverage ratchets.
- `yarn lint`, `yarn build`, `yarn check:bundle` — strict types, lint, production and bundle checks.
- `yarn playwright test --config=playwright.ui-theme.config.ts` — local gallery desktop/mobile CSS, scoping, focus, interaction, and responsive checks using the existing installed browser tooling. Separate from production-route browser tests.

## Backend and editor follow-up

No Go backend changes are included. To persist/round-trip themes, add optional JSON theme fields to backend page/table models and their update/copy paths; do not strip the nested config. The frontend can already consume delivered theme configuration. The page editor can later expose preset/mode/density pickers, typography controls, partial overrides, validation issues, and a live preview. No editor controls or persistence migration are required for static frontend usage.
