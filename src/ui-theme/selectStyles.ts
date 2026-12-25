import type { CSSObjectWithLabel } from "react-select";
const font = { fontFamily: "var(--ui-type-table-cell-font-family)", fontSize: "var(--ui-type-table-cell-font-size)", fontWeight: "var(--ui-type-table-cell-font-weight)", lineHeight: "var(--ui-type-table-cell-line-height)", letterSpacing: "var(--ui-type-table-cell-letter-spacing)" };
/** Existing react-select inline style adapter; values reference the nearest UI scope. */
export const uiSelectStyles = {
  control: (base: CSSObjectWithLabel, state: { isFocused: boolean; isDisabled: boolean }): CSSObjectWithLabel => ({ ...base, ...font, minHeight: "var(--ui-table-control-height)", height: "auto", background: state.isDisabled ? "var(--ui-table-disabled-background)" : "var(--ui-table-input-background)", border: "var(--ui-table-border-width) solid var(--ui-table-border)", borderRadius: "var(--ui-table-input-radius)", boxShadow: state.isFocused ? "0 0 0 var(--ui-table-focus-width) var(--ui-table-accent)" : "none", transition: "border-color 140ms ease", ":hover": { borderColor: "var(--ui-table-input-border)" } }),
  valueContainer: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, padding: "0.125rem 0.75rem" }),
  menu: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, ...font, background: "var(--ui-table-popover-background)", color: "var(--ui-table-text)", border: "var(--ui-table-border-width) solid var(--ui-table-border)", borderRadius: "var(--ui-table-input-radius)", boxShadow: "var(--ui-table-popover-shadow)", zIndex: 60 }),
  menuList: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, padding: "var(--ui-table-control-gap)" }),
  option: (base: CSSObjectWithLabel, state: { isSelected: boolean; isFocused: boolean }): CSSObjectWithLabel => ({ ...base, ...font, padding: "var(--ui-table-control-padding)", borderRadius: "var(--ui-table-input-radius)", color: state.isSelected ? "var(--ui-table-selected-text)" : "var(--ui-table-text)", background: state.isSelected ? "var(--ui-table-selected-background)" : state.isFocused ? "var(--ui-table-hover-background)" : "transparent", ":hover": { background: "var(--ui-table-hover-background)" } }),
  placeholder: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, ...font, color: "var(--ui-table-muted)", margin: 0 }),
  input: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, ...font, color: "var(--ui-table-input-text)", margin: 0, padding: 0, minHeight: 0, border: 0 }),
  singleValue: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, ...font, color: "var(--ui-table-input-text)", margin: 0 }),
  multiValue: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, background: "var(--ui-table-chip-background)", borderRadius: "var(--ui-table-input-radius)" }),
  multiValueLabel: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, ...font, color: "var(--ui-table-chip-text)" }),
  multiValueRemove: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, color: "var(--ui-table-chip-text)", ":hover": { background: "var(--ui-table-hover-background)" } }),
  indicatorSeparator: (): CSSObjectWithLabel => ({ display: "none" }),
  indicatorsContainer: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, height: "calc(var(--ui-table-control-height) - 2px)" }),
  dropdownIndicator: (base: CSSObjectWithLabel): CSSObjectWithLabel => ({ ...base, padding: "0 0.5rem", color: "var(--ui-table-muted)" }),
};
