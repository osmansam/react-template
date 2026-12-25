/**
 * Dashboard blocks: one component type ("dashboard") with several layouts.
 * Every layout reads the same shape - a list of rows plus a map from the
 * layout's slots to field names - so any schema, pipeline or workflow fits.
 *
 * This folder's types.ts, DashboardBlockView.tsx and dashboard-blocks.css are
 * kept identical in react-template and tenantPanel (which uses them to preview).
 */
export const DASHBOARD_COMPONENT_TYPE = "dashboard";

export type DashboardVariant =
  | "metrics"
  | "chart"
  | "table"
  | "kanban"
  | "progress"
  | "feed"
  | "gauge"
  | "orgChart"
  | "map"
  | "hero";

export type DashboardRow = Record<string, unknown>;
export type DashboardSource = "static" | "schema" | "pipeline" | "workflow";
export type DashboardTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface DashboardSeries {
  field: string;
  label?: string;
}

export interface DashboardAction {
  label: string;
  href: string;
  primary?: boolean;
}

export interface DashboardOptions {
  /** Text before / after numbers, e.g. "$" or "%". */
  prefix?: string;
  suffix?: string;
  /** Metrics: which direction is good news. Defaults to "up". */
  goodDirection?: "up" | "down";
  chart?: "line" | "area" | "bar" | "stackedBar";
  height?: number;
  series?: DashboardSeries[];
  columns?: DashboardSeries[];
  /** Kanban: column order. Values not listed follow in the order they appear. */
  lanes?: string[];
  /** Kanban: let people move cards. Only works with a schema source. */
  allowMove?: boolean;
  /** Progress: compare each row with the first one instead of its own maximum. */
  funnel?: boolean;
  centerLabel?: string;
  subtitle?: string;
  icon?: string;
  actions?: DashboardAction[];
  /** Overrides the automatic colour of a status value. */
  tones?: Record<string, DashboardTone>;
}

export interface DashboardBlockConfig {
  variant: DashboardVariant;
  source: DashboardSource;
  limit?: number;
  rows?: DashboardRow[];
  fields?: Record<string, string>;
  options?: DashboardOptions;
}

export interface DashboardSlot {
  key: string;
  label: string;
  required?: boolean;
}

export interface DashboardVariantInfo {
  label: string;
  description: string;
  slots: DashboardSlot[];
}

export const DASHBOARD_VARIANTS: Record<DashboardVariant, DashboardVariantInfo> = {
  metrics: {
    label: "Metric cards",
    description: "Big numbers with a change and a small trend line",
    slots: [
      { key: "label", label: "Label", required: true },
      { key: "value", label: "Value", required: true },
      { key: "delta", label: "Change (%)" },
      { key: "caption", label: "Caption" },
      { key: "trend", label: "Trend (list of numbers)" },
      { key: "icon", label: "Icon name" },
      { key: "status", label: "Status" },
    ],
  },
  chart: {
    label: "Trend chart",
    description: "Lines, areas or bars over time or by category",
    slots: [{ key: "x", label: "Horizontal axis", required: true }],
  },
  table: {
    label: "Compact table",
    description: "A short list with coloured statuses",
    slots: [{ key: "status", label: "Status column" }],
  },
  kanban: {
    label: "Kanban board",
    description: "Cards grouped into stages",
    slots: [
      { key: "lane", label: "Stage", required: true },
      { key: "title", label: "Title", required: true },
      { key: "amount", label: "Amount" },
      { key: "person", label: "Person" },
      { key: "caption", label: "Caption" },
      { key: "tag", label: "Tag" },
    ],
  },
  progress: {
    label: "Progress list",
    description: "Progress bars or a conversion funnel",
    slots: [
      { key: "label", label: "Label", required: true },
      { key: "value", label: "Value", required: true },
      { key: "max", label: "Maximum" },
      { key: "caption", label: "Caption" },
      { key: "status", label: "Status" },
    ],
  },
  feed: {
    label: "Activity feed",
    description: "Alerts, events or recent changes",
    slots: [
      { key: "title", label: "Title", required: true },
      { key: "caption", label: "Details" },
      { key: "time", label: "Time" },
      { key: "status", label: "Status" },
      { key: "badge", label: "Badge" },
    ],
  },
  gauge: {
    label: "Health ring",
    description: "Shares of a total around one headline number",
    slots: [
      { key: "label", label: "Label", required: true },
      { key: "value", label: "Value", required: true },
      { key: "status", label: "Status" },
    ],
  },
  orgChart: {
    label: "Org chart",
    description: "People or items linked to a parent",
    slots: [
      { key: "id", label: "ID", required: true },
      { key: "parent", label: "Parent ID", required: true },
      { key: "title", label: "Name", required: true },
      { key: "caption", label: "Role" },
    ],
  },
  map: {
    label: "Location plot",
    description: "Points placed by latitude and longitude",
    slots: [
      { key: "lat", label: "Latitude", required: true },
      { key: "lng", label: "Longitude", required: true },
      { key: "label", label: "Label" },
      { key: "value", label: "Size" },
      { key: "status", label: "Status" },
    ],
  },
  hero: {
    label: "Banner",
    description: "A coloured header with buttons",
    slots: [],
  },
};

export const readField = (row: DashboardRow, path: string | undefined): unknown => {
  if (!path) return undefined;
  if (Object.hasOwn(row, path)) return row[path];
  return path.split(".").reduce<unknown>(
    (current, key) =>
      current !== null && typeof current === "object"
        ? (current as Record<string, unknown>)[key]
        : undefined,
    row,
  );
};

/** Populated references show their name rather than raw JSON. */
export const toText = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(toText).filter(Boolean).join(", ");
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    return toText(record.name ?? record.title ?? record.label ?? record._id);
  }
  return String(value);
};

export const toNumber = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;
  const parsed = Number(value.replace(/[%\s]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};

export const toNumbers = (value: unknown): number[] => {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  return list.map(toNumber).filter((item): item is number => item !== null);
};

export const formatValue = (value: unknown, options: DashboardOptions = {}): string => {
  if (value === null || value === undefined || value === "") return "–";
  if (typeof value !== "number") return toText(value);
  // With a currency in front, cents always show both digits.
  const cents = !!options.prefix && !Number.isInteger(value) ? 2 : 0;
  const text = value.toLocaleString("en-US", { minimumFractionDigits: cents, maximumFractionDigits: 2 });
  return `${options.prefix ?? ""}${text}${options.suffix ?? ""}`;
};

const TONE_WORDS: [DashboardTone, RegExp][] = [
  ["neutral", /^(inactive|archived|draft|closed|none|low(?! stock)|pasif|taslak)\b/i],
  ["danger", /^(critical|fail|error|overdue|out of stock|cancel|blocked|urgent|high|unhealthy|unpaid|rejected|down|offline|iptal|gecik|reddedildi|kritik)/i],
  ["warning", /^(warning|pending|low stock|medium|review|in review|degraded|delay|at risk|waiting|bekli|uyarı)/i],
  ["success", /^(active|done|complete|paid|healthy|success|approved|on time|in stock|shipped|delivered|resolved|online|won|aktif|tamamlan|ödendi|onaylan)/i],
  ["info", /^(open|new|in progress|running|scheduled|yeni|açık|devam)/i],
];

export const toneOf = (
  value: unknown,
  overrides: DashboardOptions["tones"] = {},
): DashboardTone => {
  const text = toText(value).trim();
  if (Object.hasOwn(overrides, text)) return overrides[text];
  return TONE_WORDS.find(([, pattern]) => pattern.test(text))?.[0] ?? "neutral";
};

/** Only web addresses and in-app paths may become links. */
export const safeHref = (href: string | undefined): string | undefined => {
  const value = href?.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value) || /^#/.test(value)) return value;
  return /^\/(?![/\\])/.test(value) ? value : undefined;
};

export interface TreeNode {
  row: DashboardRow;
  children: TreeNode[];
}

/** Unknown parents become roots; people caught in a loop are still shown once. */
export const buildTree = (rows: DashboardRow[], get: (row: DashboardRow, slot: string) => unknown): TreeNode[] => {
  const ids = new Set(rows.map((row) => toText(get(row, "id"))));
  const parentOf = (row: DashboardRow) => {
    const raw = get(row, "parent");
    const parent = raw !== null && typeof raw === "object" ? toText((raw as DashboardRow)._id) : toText(raw);
    return ids.has(parent) && parent !== toText(get(row, "id")) ? parent : "";
  };
  const seen = new Set<DashboardRow>();
  const visit = (row: DashboardRow): TreeNode => {
    seen.add(row);
    const id = toText(get(row, "id"));
    const children: TreeNode[] = [];
    for (const other of rows) {
      if (id && !seen.has(other) && parentOf(other) === id) children.push(visit(other));
    }
    return { row, children };
  };
  const roots = rows.filter((row) => !parentOf(row)).map(visit);
  for (const row of rows) if (!seen.has(row)) roots.push(visit(row));
  return roots;
};

/** Accepts a plain list, a page of items, or a single record. */
export const rowsFrom = (data: unknown): DashboardRow[] => {
  const isRow = (value: unknown): value is DashboardRow =>
    typeof value === "object" && value !== null && !Array.isArray(value);
  if (Array.isArray(data)) return data.filter(isRow);
  if (!isRow(data)) return [];
  const list = data.items ?? data.data ?? data.list;
  return Array.isArray(list) ? list.filter(isRow) : [data];
};
