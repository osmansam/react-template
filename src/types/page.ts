import type { SelectFilterBinding } from "./selectFilters";
import type { PageRequestDefinition, PageRequestConnection } from "./pageRequests";
/**
 * Types matching the Go backend PageModel structure
 */

export type BindingKind =
  | "schema"
  | "pipeline"
  | "workflow"
  | "api"
  | "function";

export type RuntimeValueType =
  | "string"
  | "number"
  | "boolean"
  | "date"
  | "monthYear"
  | "dateRange"
  | "stringArray"
  | "numberArray"
  | "record";

export interface PageVariableDefinition {
  id: string;
  key: string;
  type: RuntimeValueType;
  initialValue?: unknown;
}

export interface PageFilterPlacement {
  kind: "navbar" | "cell";
  cellId?: string;
}

export interface PageFilterDefinition {
  language?: string;
  id: string;
  key: string;
  label: string;
  type: RuntimeValueType;
  defaultValue?: unknown;
  defaultPreset?:
    | "today"
    | "yesterday"
    | "tomorrow"
  | "currentMonthYear"
    | "thisWeek"
    | "lastWeek"
    | "thisMonth"
    | "lastMonth"
    | "thisYear"
    | "lastYear";
  arraySerialization?: "comma" | "repeat";
  placement: PageFilterPlacement;
}

export type ComponentOutputSource =
  | {
      kind: "tableFilter";
      filterId: string;
    }
  | {
      kind: "tableSelectedIds";
    }
  | { kind: "tableSelectedRecord" }
  | {
      kind: "tableSearch";
    }
  | {
      kind: "infoBlockSelection";
      valueKey: string;
    };

export interface ComponentOutputDefinition {
  id: string;
  key: string;
  type: RuntimeValueType;
  source: ComponentOutputSource;
}

export type ParameterBinding =
  | {
      source: "static";
      value: unknown;
    }
  | {
      source: "pageFilter";
      filterId: string;
      field?: "value" | "month" | "year" | "start" | "end" | "preset" | "timezone";
    }
  | {
      source: "pageVariable";
      variableId: string;
    }
  | {
      source: "componentOutput";
      componentId: string;
      outputId: string;
      field?: "start" | "end" | "preset" | "timezone";
    }
  | {
      source: "system";
      value: "today" | "thisWeek" | "thisMonth" | "thisYear" | "now";
      field?: "start" | "end";
    }
  | {
      source: "derived";
      input: ParameterBinding;
      transform: "previousCalendarPeriod" | "previousEqualDuration";
      field?: "start" | "end";
    };

export interface DataBinding {
  kind: BindingKind;
  schemaName?: string;
  pipelineName?: string;
  workflowName?: string;
  apiName?: string;
  functionName?: string;
  params?: Record<string, unknown>;
  parameters?: Record<string, ParameterBinding>;
}

export interface GroupBy {
  groupByObjectId: string; // Schema name to group by (e.g., "can")
  groupByField: string; // Field name to display from grouped object (e.g., "name")
  groupedSchemaName?: string;
  groupedField?: string;
  sourceSchemaName?: string;
  sourceValueField?: string;
  sourceLabelField?: string;
  filterField?: string;
}

export type LinkType = "external" | "internal" | "email" | "phone" | "file";

export interface RowClassConfig {
  condition: string;
  className: string;
}

export interface TableLinkConfig {
  template?: string;
  labelField?: string;
  type?: LinkType;
}

export type TableColumnType =
  | "field"
  | "lookupLabel"
  | "computedLabel"
  | "template"
  | "progressBar"
  | "number"
  | "currency"
  | "percentage"
  | "growthPercentage"
  | "date"
  | "boolean"
  | "booleanSwitch"
  | "image"
  | "badge"
  | "array";

export type TableDateFormat =
  | "MM/DD/YYYY"
  | "DD/MM/YYYY"
  | "YYYY/MM/DD"
  | "DD-MM-YYYY"
  | "MM-DD-YYYY"
  | "YYYY-MM-DD";

export interface TableComputedLabelRule {
  condition?: string;
  value?: string;
}

export interface TableProgressBarColorRule {
  condition?: string;
  color?: string;
}

export interface TableProgressBarConfig {
  sourceField?: string;
  max?: number;
  maxField?: string;
  color?: string;
  trackColor?: string;
  height?: number;
  width?: number;
  showValue?: boolean;
  colorRules?: TableProgressBarColorRule[];
}

export interface TableLookupLabelConfig {
  schemaName?: string;
  matchField?: string;
  labelField?: string;
}

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type ToggleRequestEffect =
  | { type: "set"; field: string; value: JsonValue }
  | { type: "omit" };

export interface ToggleBinding {
  toggleId: string;
  when: boolean;
}

export interface TableToggleConfig {
  id: string;
  label: string;
  defaultValue: boolean;
  isUpperSide?: boolean;
  request?: {
    on?: ToggleRequestEffect;
    off?: ToggleRequestEffect;
  };
}

export interface GeneratedRelationColumnsConfig {
  id: string;
  arrayField: string;
  sourceSchemaName: string;
  sourceIdField?: string;
  sourceLabelField: string;
  sourceLimit?: number;
  visibilityToggle?: ToggleBinding;
  booleanEditToggle?: ToggleBinding;
}

export interface TableColumnConfig {
  field: string;
  type?: TableColumnType;
  displayName?: string;
  dateFormat?: TableDateFormat;
  lookup?: TableLookupLabelConfig;
  computedLabelRules?: TableComputedLabelRule[];
  template?: string;
  fallbackValue?: string;
  progressBar?: TableProgressBarConfig;
  cellClassName?: RowClassConfig[];
  link?: TableLinkConfig;
  visibilityToggle?: ToggleBinding;
  booleanEditToggle?: ToggleBinding;
  booleanDisplayToggle?: ToggleBinding;
}

export interface TableRowsConfig {
  className?: RowClassConfig[];
}

export interface TableNestedRowColumnConfig {
  field: string;
  displayName?: string;
  type?: TableColumnType;
  dateFormat?: TableDateFormat;
  lookup?: TableLookupLabelConfig;
  fallbackValue?: string;
}

export interface TableNestedRowsConfig {
  enabled?: boolean;
  field?: string;
  header?: string;
  columns?: TableNestedRowColumnConfig[];
}

export interface TableCacheConfig {
  invalidateKeys?: string[];
}

export type TableActionKind =
  | "create"
  | "edit"
  | "delete"
  | "update"
  | "link"
  | "defaults";
export type TableActionModalType = "none" | "confirm" | "form";
export type TableActionInputType =
  | "text"
  | "date"
  | "number"
  | "select"
  | "textarea"
  | "image"
  | "password"
  | "time"
  | "color"
  | "checkbox"
  | "hour"
  | "monthYear"
  | "defaults";
export type TableActionFormKeyType =
  | "string"
  | "number"
  | "color"
  | "date"
  | "boolean"
  | "checkbox"
  | "stringArray"
  | "numberArray"
  | "intArray";
export type TableActionOptionsSource = "static" | "schema";

export interface TableActionFieldConfig {
  field: string;
  required?: boolean;
  disabledCondition?: string;
}

export interface TableActionFormOptionConfig {
  value: string | number;
  label: string;
}

export interface SelectOptionDisplayConfig {
  leftTemplate?: string;
  rightTemplate?: string;
}

export interface TableActionFormFieldConfig {
  id?: string;
  formKey: string;
  type: TableActionInputType;
  formKeyType?: TableActionFormKeyType;
  label?: string;
  placeholder?: string;
  required?: boolean;
  requiredCondition?: string;
  disabledCondition?: string;
  isDisabled?: boolean;
  isMultiple?: boolean;
  isNumberButtonsActive?: boolean;
  optionsSource?: TableActionOptionsSource;
  staticOptions?: TableActionFormOptionConfig[];
  staticOptionsJson?: string;
  sourceSchemaName?: string;
  sourceValueField?: string;
  sourceLabelField?: string;
  sourceDataFields?: string[];
  optionDisplay?: SelectOptionDisplayConfig;
  sourceRequestFilters?: Record<string, unknown>;
  sourceFilterBindings?: SelectFilterBinding[];
  sourceFilterCondition?: string;
  invalidateKeys?: string[];
  defaultValue?: string | number | boolean | string[] | number[];
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  validationMessage?: string;
}

export type TableFilterPanelInputConfig = TableActionFormFieldConfig;

export interface TableFilterPanelConfig {
  inputs?: TableFilterPanelInputConfig[];
}

export interface TableBulkActionsConfig {
  edit?: TableActionConfig;
  delete?: TableActionConfig;
}

export interface TableActionSubmitConfig {
  workflowName?: string;
  workflowSchema?: string;
  functionName?: string;
}

export interface TableActionFormLayoutConfig {
  columns?: 1 | 2 | 3 | 4;
  allowOverflow?: boolean;
  topClassName?: string;
  generalClassName?: string;
}

export interface TableActionConfig {
  id?: string;
  key?: string;
  kind: TableActionKind;
  label?: string;
  buttonName?: string;
  icon?: string;
  order?: number;
  enabled?: boolean;
  modalType?: TableActionModalType;
  formFields?: TableActionFormFieldConfig[];
  formLayout?: TableActionFormLayoutConfig;
  fields?: string[];
  excludeFields?: string[];
  fieldOverrides?: TableActionFieldConfig[];
  constantValues?: Record<string, unknown>;
  constantValuesJson?: string;
  disabledCondition?: string;
  hiddenCondition?: string;
  requiredCondition?: string;
  confirmTitle?: string;
  confirmText?: string;
  submit?: TableActionSubmitConfig;
  path?: string;
  linkTemplate?: string;
  linkType?: LinkType;
  className?: string;
  buttonClassName?: string;
  isButton?: boolean;
}

export interface TableComponentConfig {
  theme?: import("../ui-theme/types").UIThemeConfig;
  actionsColumnLabel?: string;
  searchPlaceholder?: string;
  dataMode?: "paginated" | "all" | "arrayField";
  title?: string;
  enableSearch?: boolean;
  columns?: TableColumnConfig[];
  dataFields?: string[];
  rows?: TableRowsConfig;
  nestedRows?: TableNestedRowsConfig;
  arraySource?: TableArraySourceConfig;
  cache?: TableCacheConfig;
  constantFilters?: Record<string, unknown>;
  constantSort?: {
    sort?: string;
    asc?: 0 | 1 | boolean | string | number;
  };
  addButton?: TableActionConfig;
  actions?: TableActionConfig[];
  bulkActions?: TableBulkActionsConfig;
  filterPanel?: TableFilterPanelConfig;
  toggles?: TableToggleConfig[];
  generatedRelationColumns?: GeneratedRelationColumnsConfig[];
  drag?: TableDragConfig;
}

export interface TableDragConfig {
  enabled: boolean;
  orderField: string;
}

export interface TableArraySourceConfig {
  enabled?: boolean;
  field?: string;
  rowIdentityField?: string;
  parentId?: ParameterBinding;
  autoGenerate?: {
    columns: boolean;
    add: boolean;
    edit: boolean;
    delete: boolean;
    reorder: boolean;
  };
}

export type FormAreaKey = "top" | "main" | "bottom" | "left" | "right";
export type FormFieldWidth = "full" | "half" | "third";
export type FormLayoutVariant = "modal" | "page";

export interface FormAreaConfig {
  key: FormAreaKey;
  title?: string;
  order?: number;
  className?: string;
}

export interface FormLayoutConfig {
  variant?: FormLayoutVariant;
  columns?: 1 | 2 | 3;
  areas?: FormAreaConfig[];
}

export interface FormFieldConfig extends TableActionFormFieldConfig {
  area?: FormAreaKey;
  order?: number;
  width?: FormFieldWidth;
}

export interface FormObjectListDisplayConfig {
  primaryField?: string;
  primaryTemplate?: string;
  secondaryField?: string;
  secondaryTemplate?: string;
  rightTemplate?: string;
  imageField?: string;
  priceComparison?: FormPriceComparisonConfig;
}

export interface FormPriceComparisonConfig {
  originalField: string;
  discountedField: string;
  currency?: string;
  precision?: number;
}

export type FormObjectActionKind =
  | "editObject"
  | "removeObject"
  | "increment"
  | "decrement";

export interface FormObjectActionConfig {
  kind: FormObjectActionKind;
  label?: string;
  icon?: string;
  position?: "start" | "end";
  field?: string;
  min?: number;
  max?: number;
  step?: number;
}

export interface FormFieldMappingConfig {
  sourceFormKey: string;
  sourceField: string;
  targetField: string;
  required?: boolean;
}

export interface FormObjectListMergeConfig {
  matchField: string;
  quantityField: string;
}

export interface FormQuantityDiscountTierConfig {
  minimumQuantity: number;
  discountPercentage: number;
}

export interface FormItemCalculationConfig {
  operation: "multiply" | "quantityDiscount";
  inputs: string[];
  originalTargetField?: string;
  targetField: string;
  minimumQuantity?: number;
  discountPercentage?: number;
  discountTiers?: FormQuantityDiscountTierConfig[];
  discountMessage?: string;
  precision?: number;
}

export interface FormValueFormatConfig {
  style?: "currency" | "number";
  currency?: string;
  precision?: number;
}

export interface FormSummaryConfig {
  key: string;
  label?: string;
  area?: FormAreaKey;
  order?: number;
  operation: "sum" | "copy";
  objectListKey?: string;
  sourceField: string;
  targetField: string;
  format?: FormValueFormatConfig;
}

export type FormActionKind = "addObject" | "submit";

export interface FormActionConfig {
  kind: FormActionKind;
  label?: string;
  buttonName?: string;
  area?: FormAreaKey;
  targetObjectList?: string;
  sourceFields?: string[];
  clearSourceFields?: string[];
  preserveSourceFields?: string[];
  enabled?: boolean;
  order?: number;
}

export interface FormObjectListConfig {
  key: string;
  title?: string;
  area?: FormAreaKey;
  source?: "embedded";
  itemFields?: string[];
  mergeOnAdd?: FormObjectListMergeConfig;
  fieldMappings?: FormFieldMappingConfig[];
  itemCalculations?: FormItemCalculationConfig[];
  addAction?: FormActionConfig;
  display?: FormObjectListDisplayConfig;
  actions?: FormObjectActionConfig[];
}

export type FormSubmitMode = "create" | "createMany" | "workflow";

export interface FormSubmitConfig {
  mode?: FormSubmitMode;
  buttonName?: string;
  constantValues?: Record<string, unknown>;
  bulkObjectListKey?: string;
  workflowSchema?: string;
  workflowName?: string;
}

export interface FormComponentConfig {
  title?: string;
  schemaName: string;
  layout?: FormLayoutConfig;
  fields?: FormFieldConfig[];
  objectLists?: FormObjectListConfig[];
  summaries?: FormSummaryConfig[];
  actions?: FormActionConfig[];
  submit?: FormSubmitConfig;
}

export type InfoBlocksSource = "static" | "schema" | "pipeline" | "workflow";

export interface InfoBlockColorRule {
  condition?: string;
  color?: string;
}

export interface InfoBlockItemConfig {
  title?: string;
  value?: string;
  footer?: string;
  color?: string;
  titleColorRules?: InfoBlockColorRule[];
  footerColorRules?: InfoBlockColorRule[];
  clickValues?: Record<string, unknown>;
}

export interface InfoBlocksConfig {
  source?: InfoBlocksSource;
  items?: InfoBlockItemConfig[];
  isDynamic?: boolean;
  dynamicLimit?: number;
  dynamicItem?: InfoBlockItemConfig;
}

export interface DistributionBlockItemConfig {
  label?: string;
  value?: string;
  percent?: string;
  color?: string;
}

export interface DistributionBlocksConfig {
  source?: InfoBlocksSource;
  items?: DistributionBlockItemConfig[];
  isDynamic?: boolean;
  dynamicLimit?: number;
  dynamicItem?: DistributionBlockItemConfig;
}

export interface RelationMatrixConfig {
  rowSchemaName: string;
  rowIdField: string;
  rowLabelField: string;
  columnSchemaName: string;
  columnIdField: string;
  columnLabelField: string;
  targetArrayField: string;
  targetItemMatchField: string;
  columnLimit?: number;
  filterPanel?: TableFilterPanelConfig;
  toggles?: TableToggleConfig[];
  visibilityToggle?: ToggleBinding;
  editToggle?: ToggleBinding;
}

export type ComponentType =
  | "table"
  | "relationMatrix"
  | "tabPanel"
  | "form"
  | "text"
  | "custom"
  | "calendar"
  | "infoBlocks"
  | "distributionBlocks"
  // Chart types
  | "barChart"
  | "lineChart"
  | "pieChart"
  | "areaChart"
  | "radarChart"
  | "heatmapChart"
  | "scatterChart"
  | "funnelChart"
  | "sankeyChart"
  | "sunburstChart"
  | "treemapChart"
  | "calendarChart"
  | "bumpChart"
  | "streamChart"
  | "waffleChart"
  | "circlePackingChart";

export interface TabContent {
  id?: string; // Tab identifier for operations like Excel upload
  title: string;
  icon?: string;
  components: ComponentBlock[];
}

// Alias for backend compatibility
export type TabPanelTab = TabContent;

export interface ComponentBlock {
  requestBindings?: Record<string, PageRequestConnection>;
  id: string;
  stateKey?: string;
  type: ComponentType;
  title?: string;
  order?: number;
  dataBinding?: DataBinding;
  outputs?: ComponentOutputDefinition[];
  groupBy?: GroupBy; // Grouping configuration for table components
  table?: TableComponentConfig;
  relationMatrix?: RelationMatrixConfig;
  form?: FormComponentConfig;
  isAuthorized?: boolean;
  authorizeRole?: string[];
  tabs?: TabContent[]; // For tabPanel type
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props?: Record<string, any>;
}

export interface GridCell {
  id: string;
  row: number;
  column: number;
  rowSpan?: number;
  colSpan?: number;
  components: ComponentBlock[];
}

export interface GridSection {
  columns: number;
  gap?: number;
  cells: GridCell[];
}

export interface PageTab {
  id: string;
  label: string;
  icon?: string;
  order: number;
  sections: PageSection[];
}

export interface TabsSection {
  tabs: PageTab[];
}

export type SectionType = "grid" | "component" | "tabs";

export interface PageSection {
  id?: string;
  type?: SectionType;
  order?: number;
  grid?: GridSection;
  tabs?: TabsSection;
  component?: ComponentBlock;
  columns?: number;
  gap?: number;
  cells?: GridCell[];
}

export interface PageModel {
  theme?: import("../ui-theme/types").UIThemeConfig;
  requests?: PageRequestDefinition[];
  id?: string;
  _id?: string;
  parentPageId?: string;
  name: string;
  variables?: PageVariableDefinition[];
  filters?: PageFilterDefinition[];
  icon?: string;
  slug?: string;
  order?: number;
  isGroupOnly?: boolean;
  isOnSidebar?: boolean;
  isMainPage?: boolean;
  isAuthenticated?: boolean;
  isAuthorized?: boolean;
  authorizeRole?: string[];
  pageNavigator?: PageNavigatorConfig;
  sections: PageSection[];
  subPage?: PageModel; // Nested sub-page
}

export type PageNavigatorMode = "automatic" | "custom";
export type PageNavigatorDestination =
  | { type: "page"; pageId: string }
  | { type: "external"; url: string };
export interface PageNavigatorOverride {
  pageId: string;
  label?: string;
  hidden?: boolean;
}
export interface PageNavigatorAdditionalItem {
  id: string;
  label: string;
  destination: PageNavigatorDestination;
  openInNewTab?: boolean;
}
export interface PageNavigatorConfig {
  enabled: boolean;
  mode: PageNavigatorMode;
  showHome: boolean;
  homeLabel?: string;
  overrides?: PageNavigatorOverride[];
  additionalItems?: PageNavigatorAdditionalItem[];
}
