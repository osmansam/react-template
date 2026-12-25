import React, { useMemo } from "react";
import { DataBinding, DistributionBlocksConfig, DistributionBlockItemConfig } from "../../../types/page";
import { resolveTemplate } from "../../../utils/templateExpressions";
import {
  useGetTableSourceItems,
  useGetWorkflowData,
} from "../../../utils/dynamic";

type DistributionBlocksProps = {
  title?: string;
  config?: DistributionBlocksConfig;
  dataBinding?: DataBinding;
  resolvedParams?: Record<string, unknown>;
  sourceRevision?: string;
  enabled?: boolean;
};

const CURATED_COLORS = [
  "#4f46e5", // Indigo
  "#06b6d4", // Cyan
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ec4899", // Pink
  "#8b5cf6", // Purple
  "#f97316", // Orange
  "#14b8a6", // Teal
  "#3b82f6", // Blue
  "#6366f1", // Indigo Light
];

const parsePercent = (value: string): number => {
  const parsed = Number(value.replace("%", "").trim());
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(Math.max(parsed, 0), 100);
};

const formatPercent = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) return "%0";
  return trimmed.startsWith("%") ? trimmed : `%${trimmed.replace("%", "")}`;
};

const DistributionBlocks: React.FC<DistributionBlocksProps> = ({
  title,
  config,
  dataBinding,
  resolvedParams,
  sourceRevision = "",
  enabled = true,
}) => {
  const source = config?.source || "static";
  const isDynamic = config?.isDynamic || false;
  const limit = isDynamic ? (config?.dynamicLimit || 50) : 1;

  const shouldFetchTable =
    source !== "static" &&
    source !== "workflow" &&
    Boolean(dataBinding?.schemaName);

  const payload = useGetTableSourceItems<Record<string, unknown>>(
    1,
    limit,
    shouldFetchTable
      ? {
          kind: dataBinding?.kind as "schema" | "pipeline" | "workflow",
          schemaName: dataBinding?.schemaName,
          pipelineName: dataBinding?.pipelineName,
          workflowName: dataBinding?.workflowName,
          params: dataBinding?.params,
        }
      : {},
    {},
    resolvedParams,
    sourceRevision,
    enabled && shouldFetchTable,
  );

  const workflowData = useGetWorkflowData<Record<string, unknown>>(
    source === "workflow"
      ? {
          schemaName: dataBinding?.schemaName,
          workflowName: dataBinding?.workflowName,
          params: dataBinding?.params,
        }
      : {},
    resolvedParams,
    sourceRevision,
    enabled && source === "workflow",
  );

  const context = useMemo<Record<string, unknown>>(() => {
    if (source === "workflow") {
      return workflowData || {};
    }
    const firstItem = payload?.items?.[0] || {};
    return {
      ...firstItem,
      items:
        (firstItem as Record<string, unknown>).items !== undefined
          ? (firstItem as Record<string, unknown>).items
          : payload?.items || [],
      totalItems: payload?.totalItems,
      totalPages: payload?.totalPages,
      currentPage: payload?.currentPage,
    };
  }, [payload, source, workflowData]);

  const resolvedItems = useMemo<Array<DistributionBlockItemConfig & { itemContext?: Record<string, unknown> }>>(() => {
    if (!isDynamic) {
      return (config?.items || []).slice(0, 5);
    }

    let dataList: Record<string, unknown>[] = [];
    if (source === "workflow") {
      if (Array.isArray(workflowData)) {
        dataList = workflowData;
      } else if (workflowData && typeof workflowData === "object") {
        const arrayField =
          workflowData.items ||
          workflowData.data ||
          workflowData.list;
        if (Array.isArray(arrayField)) {
          dataList = arrayField;
        } else {
          dataList = [workflowData];
        }
      }
    } else {
      dataList = payload?.items || [];
    }

    const dynamicItem = config?.dynamicItem;
    if (!dynamicItem) return [];

    const maxLimit = config?.dynamicLimit || 50;
    return dataList.slice(0, maxLimit).map((dataItem, index) => {
      const rawColor = resolveTemplate(dynamicItem.color || "", dataItem) || dynamicItem.color;
      const color = rawColor?.toLowerCase() === "random"
        ? CURATED_COLORS[index % CURATED_COLORS.length]
        : rawColor;
      return {
        label: resolveTemplate(dynamicItem.label || "", dataItem),
        value: resolveTemplate(dynamicItem.value || "", dataItem),
        percent: resolveTemplate(dynamicItem.percent || "", dataItem),
        color,
        itemContext: dataItem,
      };
    });
  }, [isDynamic, config?.items, config?.dynamicItem, config?.dynamicLimit, source, workflowData, payload?.items]);

  if (resolvedItems.length === 0) return null;

  return (
    <section className="h-full rounded-xl border border-[var(--ui-page-border,#e5e5e5)] bg-[var(--ui-page-surface,#fff)] p-5 shadow-xs">
      {title && (
        <h3 className="mb-4 text-sm font-semibold text-[var(--ui-page-title,#171717)]">
          {resolveTemplate(title, context)}
        </h3>
      )}

      <div
        className="mb-6 grid gap-x-4 gap-y-3"
        style={{
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(84px, 100%), 1fr))",
        }}
      >
        {resolvedItems.map((item, index) => {
          const itemContext = item.itemContext || context;
          const color = item.color?.trim() || "#4f46e5";
          return (
            <div
              key={`${item.label || "distribution-tile"}-${index}`}
              className="flex min-w-0 flex-col"
            >
              <div
                className="truncate text-xl font-semibold leading-7 tracking-tight text-[var(--ui-page-title,#171717)]"
              >
                {resolveTemplate(item.value, itemContext)}
              </div>
              <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-[var(--ui-page-muted,#737373)]">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <span className="truncate">
                {resolveTemplate(item.label, itemContext)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-3.5">
        {resolvedItems.map((item, index) => {
          const itemContext = item.itemContext || context;
          const color = item.color?.trim() || "#4f46e5";
          const resolvedPercent = resolveTemplate(item.percent, itemContext);
          const width = parsePercent(resolvedPercent);
          return (
            <div key={`${item.label || "distribution-row"}-${index}`}>
              <div className="mb-1.5 flex items-center justify-between gap-4 text-sm text-[var(--ui-page-text,#171717)]">
                <span className="min-w-0 truncate">
                  {resolveTemplate(item.label, itemContext)}
                </span>
                <span className="shrink-0 tabular-nums text-[var(--ui-page-muted,#737373)]">{formatPercent(resolvedPercent)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ui-table-chip-background,#f5f5f5)]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${width}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DistributionBlocks;
