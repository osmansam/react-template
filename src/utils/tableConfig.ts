import {
  TableColumnConfig,
  TableComponentConfig,
  TableLookupLabelConfig,
  TableNestedRowColumnConfig,
} from "../types/page";
import { camelCase } from "lodash";
import { Field, Frontend } from "./api/container";
import { getTableTemplateFields } from "./tableColumnTemplate";

const CONDITION_KEYWORD_VALUES = new Set([
  "true",
  "false",
  "null",
  "undefined",
]);

export const getTableColumnConfig = (
  tableConfig: TableComponentConfig | undefined,
  fieldName: string,
): TableColumnConfig | undefined =>
  tableConfig?.columns?.find((column) => column.field === fieldName);

export const isTableSearchEnabled = (
  tableConfig: TableComponentConfig | undefined,
): boolean => tableConfig?.enableSearch !== false;

export const normalizeConfiguredTableRows = <T extends GenericTableRow>(
  rows: T[],
  tableConfig: TableComponentConfig | undefined,
): T[] => {
  const configuredFields = (tableConfig?.columns || [])
    .map((column) => column.field?.trim())
    .filter((field): field is string => Boolean(field));

  if (configuredFields.length === 0) return rows;

  return rows.map((row) => {
    let normalizedRow: GenericTableRow = row;

    configuredFields.forEach((field) => {
      const responseField = camelCase(field);
      if (
        responseField !== field &&
        !Object.hasOwn(row, field) &&
        Object.hasOwn(row, responseField)
      ) {
        if (normalizedRow === row) normalizedRow = { ...row };
        normalizedRow[field] = row[responseField];
      }
    });

    return normalizedRow as T;
  });
};

type GenericTableRow = Record<string, unknown>;
type LookupColumnConfig =
  | TableColumnConfig
  | (TableNestedRowColumnConfig & { fallbackValue?: string });
export type TableLookupSelectionDataMap = Map<string, GenericTableRow[]>;
export type ArraySourceTableRow<T extends GenericTableRow = GenericTableRow> =
  GenericTableRow & {
    _id: string;
    __arraySource?: {
      parentId: unknown;
      parentRow: T;
      arrayField: string;
      rowIdentityField: string;
      rowIdentityValue: unknown;
      index: number;
    };
  };
type NestedTableRow<T extends GenericTableRow> = T & {
  collapsible?: {
    collapsibleHeader?: string;
    collapsibleColumns: { key: string; isSortable: boolean }[];
    collapsibleRows: GenericTableRow[];
    collapsibleRowKeys: {
      key: string;
      isDate: boolean;
      node?: (row: GenericTableRow) => unknown;
    }[];
  };
};

const nestedRowValue = (item: unknown): GenericTableRow =>
  item && typeof item === "object" && !Array.isArray(item)
    ? (item as GenericTableRow)
    : { value: item };

const normalizeTableValue = (value: unknown): string | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

export const isTableArraySourceEnabled = (
  tableConfig: TableComponentConfig | undefined,
): boolean =>
  tableConfig?.arraySource?.enabled === true &&
  Boolean(tableConfig.arraySource.field?.trim());

export const applyTableArraySource = <T extends GenericTableRow>(
  rows: T[],
  tableConfig: TableComponentConfig | undefined,
): ArraySourceTableRow<T>[] | T[] => {
  const config = tableConfig?.arraySource;
  const arrayField = config?.field?.trim();
  const rowIdentityField = config?.rowIdentityField?.trim();
  if (!config?.enabled || !arrayField || !rowIdentityField) return rows;

  return rows.flatMap((parentRow, parentIndex) => {
    const childRows = Array.isArray(parentRow[arrayField])
      ? (parentRow[arrayField] as unknown[])
      : [];
    const parentId = parentRow._id ?? parentRow.id ?? parentIndex;

    return childRows.map((child, index) => {
      const childRow = nestedRowValue(child);
      const rowIdentityValue = childRow[rowIdentityField];
      const identity = normalizeTableValue(rowIdentityValue) ?? String(index);
      return {
        ...childRow,
        _id: `${normalizeTableValue(parentId) ?? String(parentIndex)}:${arrayField}:${identity}`,
        __arraySource: {
          parentId,
          parentRow,
          arrayField,
          rowIdentityField,
          rowIdentityValue,
          index,
        },
      };
    });
  });
};

export interface ArraySourceMutationTarget {
  parentId: string | number;
  arrayField: string;
  rowIdentityField: string;
  rowIdentity: unknown;
  index: number;
}

export const getArraySourceMutationTarget = (
  row: GenericTableRow | undefined,
): ArraySourceMutationTarget | undefined => {
  const source = (row as ArraySourceTableRow | undefined)?.__arraySource;
  if (!source) return undefined;
  if (source.parentId === undefined || source.parentId === null) return undefined;
  return {
    parentId: source.parentId as string | number,
    arrayField: source.arrayField,
    rowIdentityField: source.rowIdentityField,
    rowIdentity: source.rowIdentityValue,
    index: source.index,
  };
};

export const getTableLookupKey = (
  lookup: TableLookupLabelConfig | undefined,
): string =>
  [
    lookup?.schemaName?.trim() || "",
    lookup?.matchField?.trim() || "_id",
    lookup?.labelField?.trim() || "",
  ].join("::");

const normalizeLookupValue = normalizeTableValue;

const rawColumnValue = (
  column: Pick<LookupColumnConfig, "field">,
  row: GenericTableRow,
) => row[column.field];

export const getLookupLabelValue = (
  column: LookupColumnConfig,
  row: GenericTableRow,
  lookupData: TableLookupSelectionDataMap = new Map(),
): string => {
  const rawValue = rawColumnValue(column, row);
  const fallback =
    column.fallbackValue !== undefined
      ? column.fallbackValue
      : rawValue === undefined || rawValue === null
      ? ""
      : String(rawValue);
  const lookup = column.lookup;
  if (!lookup) return fallback;
  const schemaName = lookup.schemaName?.trim();
  const labelField = lookup.labelField?.trim();
  if (!schemaName || !labelField) return fallback;

  const matchField = lookup.matchField?.trim() || "_id";
  const rowMatchValue = normalizeLookupValue(rawValue);
  if (rowMatchValue === undefined) return fallback;

  const match = (lookupData.get(getTableLookupKey(lookup)) || []).find(
    (item) => normalizeLookupValue(item[matchField]) === rowMatchValue,
  );
  const label = match?.[labelField];
  return label === undefined || label === null || label === ""
    ? fallback
    : String(label);
};

export const collectTableLookupConfigs = (
  tableConfig: TableComponentConfig | undefined,
): TableLookupLabelConfig[] => {
  const lookups = [
    ...(tableConfig?.columns || []),
    ...(tableConfig?.nestedRows?.columns || []),
  ]
    .filter((column) => column.type === "lookupLabel")
    .map((column) => column.lookup)
    .filter(
      (lookup): lookup is TableLookupLabelConfig =>
        Boolean(lookup?.schemaName?.trim() && lookup?.labelField?.trim()),
    );

  const seen = new Set<string>();
  return lookups.filter((lookup) => {
    const key = getTableLookupKey(lookup);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const applyTableNestedRows = <T extends GenericTableRow>(
  rows: T[],
  tableConfig: TableComponentConfig | undefined,
  translate: (value: string) => string = (value) => value,
  lookupData: TableLookupSelectionDataMap = new Map(),
): NestedTableRow<T>[] => {
  const config = tableConfig?.nestedRows;
  const field = config?.field?.trim();
  const columns = (config?.columns || []).filter((column) =>
    column.field?.trim(),
  );

  if (!config?.enabled || !field || columns.length === 0) {
    return rows as NestedTableRow<T>[];
  }

  return rows.map((row) => {
    const nestedItems = Array.isArray(row[field]) ? row[field] : [];

    return {
      ...row,
      collapsible: {
        collapsibleHeader: config.header?.trim() || undefined,
        collapsibleColumns: columns.map((column) => ({
          key: translate(column.displayName?.trim() || column.field.trim()),
          isSortable: false,
        })),
        collapsibleRows: nestedItems.map(nestedRowValue),
        collapsibleRowKeys: columns.map((column) => ({
          key: column.field.trim(),
          isDate: column.type === "date",
          ...(column.type === "date" && column.dateFormat
            ? { dateFormat: column.dateFormat }
            : {}),
          ...(column.type === "lookupLabel"
            ? {
                node: (nestedRow: GenericTableRow) =>
                  getLookupLabelValue(column, nestedRow, lookupData),
              }
            : {}),
        })),
      },
    };
  });
};

export const getTableDisplayName = (
  tableConfig: TableComponentConfig | undefined,
  field: Field,
): string | undefined => getTableColumnConfig(tableConfig, field.name)?.displayName;

export const getTableCellClassName = (
  tableConfig: TableComponentConfig | undefined,
  field: Field,
) => getTableColumnConfig(tableConfig, field.name)?.cellClassName;

export const getComputedLabelValue = (
  tableConfig: TableComponentConfig | undefined,
  fieldName: string,
  row: Record<string, unknown>,
  evaluateCondition: (
    row: Record<string, unknown> & { _id: string },
    condition: string,
  ) => boolean,
): string => {
  const column = getTableColumnConfig(tableConfig, fieldName);
  if (column?.type !== "computedLabel") return "";

  const typedRow = row as Record<string, unknown> & { _id: string };
  const matchedRule = (column.computedLabelRules || []).find(
    (rule) =>
      rule.condition?.trim() &&
      evaluateCondition(typedRow, rule.condition.trim()),
  );

  return matchedRule?.value || column.fallbackValue || "";
};

const toNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
};

export const getProgressBarValue = (
  tableConfig: TableComponentConfig | undefined,
  fieldName: string,
  row: Record<string, unknown>,
  evaluateCondition: (
    row: Record<string, unknown> & { _id: string },
    condition: string,
  ) => boolean,
) => {
  const column = getTableColumnConfig(tableConfig, fieldName);
  if (column?.type !== "progressBar") return undefined;

  const config = column.progressBar || {};
  const sourceField = config.sourceField || fieldName;
  const value = toNumber(row[sourceField]) ?? 0;
  const max = config.maxField
    ? toNumber(row[config.maxField]) ?? config.max ?? 0
    : config.max ?? 0;
  const percent = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0;
  const typedRow = {
    ...row,
    [fieldName]: value,
  } as Record<string, unknown> & { _id: string };
  const matchedColorRule = (config.colorRules || []).find(
    (rule) =>
      rule.condition?.trim() &&
      evaluateCondition(typedRow, rule.condition.trim()),
  );

  return {
    value,
    max,
    percent,
    color: matchedColorRule?.color || config.color || "#4d9f24",
    trackColor: config.trackColor || "var(--ui-table-chip-background, #f5f5f5)",
    height: config.height || 12,
    width: config.width || 260,
    showValue: config.showValue !== false,
  };
};

const extractConditionFieldCandidates = (condition: string): string[] => {
  const fields = new Set<string>();
  const withoutQuotedStrings = condition.replace(/(["'])(?:\\.|(?!\1).)*\1/g, " ");

  withoutQuotedStrings.replace(/row\(([^)]+)\)/g, (_match, fieldName) => {
    const trimmedField = String(fieldName).trim();
    if (trimmedField) fields.add(trimmedField);
    return " ";
  });

  withoutQuotedStrings
    .replace(/row\(([^)]+)\)/g, " ")
    .match(/[A-Za-z_][A-Za-z0-9_.]*/g)
    ?.forEach((candidate) => {
      if (!CONDITION_KEYWORD_VALUES.has(candidate)) fields.add(candidate);
    });

  return Array.from(fields);
};

const extractClassTemplateFieldCandidates = (className: string): string[] =>
  Array.from(
    className.matchAll(/\{\{([A-Za-z_][A-Za-z0-9_]*)\}\}/g),
    (match) => match[1],
  );

export const getTableDataFieldNames = (
  tableConfig: TableComponentConfig | undefined,
  availableFieldNames?: string[],
): string[] | undefined => {
  if (
    !tableConfig?.columns?.length &&
    !tableConfig?.generatedRelationColumns?.length &&
    !tableConfig?.arraySource?.field?.trim() &&
    !tableConfig?.drag?.orderField?.trim() &&
    !tableConfig?.dataFields?.length &&
    !tableConfig?.filterPanel?.inputs?.length &&
    !tableConfig?.addButton &&
    !tableConfig?.actions?.length &&
    !tableConfig?.bulkActions &&
    !tableConfig?.rows?.className?.length
  )
    return undefined;

  const available = availableFieldNames?.length
    ? new Set(availableFieldNames)
    : undefined;
  const fields = new Set<string>();
  const addKnownField = (fieldName: string | undefined) => {
    const field = fieldName?.trim();
    if (field && (!available || available.has(field))) fields.add(field);
  };
  const addConditionFields = (condition: string | undefined) => {
    extractConditionFieldCandidates(condition || "").forEach(addKnownField);
  };

  const usesArraySource = isTableArraySourceEnabled(tableConfig);

  (tableConfig.columns || []).forEach((column) => {
    if (
      column.type !== "computedLabel" &&
      column.type !== "template" &&
      column.field
    ) {
      if (!usesArraySource) fields.add(column.field);
    }

    if (column.type === "template") {
      getTableTemplateFields(column.template).forEach(addKnownField);
    }

    column.cellClassName?.forEach((rule) => {
      extractConditionFieldCandidates(rule.condition || "").forEach(
        (candidate) => {
          if (!available || available.has(candidate)) {
            fields.add(candidate);
          }
        },
      );
      extractClassTemplateFieldCandidates(rule.className || "").forEach(
        (candidate) => {
          if (!available || available.has(candidate)) {
            fields.add(candidate);
          }
        },
      );
    });

    if (column.type === "computedLabel") {
      column.computedLabelRules?.forEach((rule) => {
        extractConditionFieldCandidates(rule.condition || "").forEach(
          (candidate) => {
            if (!available || available.has(candidate)) {
              fields.add(candidate);
            }
          },
        );
      });
    }

    if (column.type === "progressBar") {
      if (column.progressBar?.sourceField) {
        fields.add(column.progressBar.sourceField);
      }
      if (column.progressBar?.maxField) {
        fields.add(column.progressBar.maxField);
      }
      column.progressBar?.colorRules?.forEach((rule) => {
        extractConditionFieldCandidates(rule.condition || "").forEach(
          (candidate) => {
            if (!available || available.has(candidate)) {
              fields.add(candidate);
            }
          },
        );
      });
    }
  });

  tableConfig.filterPanel?.inputs?.forEach((input) =>
    addKnownField(input.formKey),
  );

  const actions = [
    ...(tableConfig.addButton ? [tableConfig.addButton] : []),
    ...(tableConfig.actions || []),
    ...(tableConfig.bulkActions?.edit ? [tableConfig.bulkActions.edit] : []),
    ...(tableConfig.bulkActions?.delete
      ? [tableConfig.bulkActions.delete]
      : []),
  ];
  actions.forEach((action) => {
    addConditionFields(action.disabledCondition);
    addConditionFields(action.hiddenCondition);
    addConditionFields(action.requiredCondition);
    action.formFields?.forEach((field) => addKnownField(field.formKey));
    action.fieldOverrides?.forEach((override) => {
      addKnownField(override.field);
      addConditionFields(override.disabledCondition);
    });
  });

  tableConfig.rows?.className?.forEach((rule) =>
    addConditionFields(rule.condition),
  );

  if (tableConfig.nestedRows?.enabled && tableConfig.nestedRows.field?.trim()) {
    fields.add(tableConfig.nestedRows.field.trim());
  }

  if (tableConfig.arraySource?.enabled && tableConfig.arraySource.field?.trim()) {
    fields.add(tableConfig.arraySource.field.trim());
  }

  tableConfig.generatedRelationColumns?.forEach((group) => {
    const arrayField = group.arrayField?.trim();
    if (arrayField && (!available || available.has(arrayField))) {
      fields.add(arrayField);
    }
  });

  const dragOrderField = tableConfig.drag?.orderField?.trim();
  if (dragOrderField && (!available || available.has(dragOrderField))) {
    fields.add(dragOrderField);
  }

  tableConfig.dataFields?.forEach(addKnownField);

  return Array.from(fields);
};

export const getTableLinkConfig = (
  tableConfig: TableComponentConfig | undefined,
  field: Field,
): Frontend | undefined => {
  const link = getTableColumnConfig(tableConfig, field.name)?.link;
  if (link) {
    return {
      linkTemplate: link.template,
      linkLabelField: link.labelField,
      linkType: link.type,
    };
  }

  return field.frontend;
};
