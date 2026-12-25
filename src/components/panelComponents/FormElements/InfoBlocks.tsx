import React, { useMemo, useState } from "react";
import {
  ComponentOutputDefinition,
  DataBinding,
  InfoBlocksConfig,
  InfoBlockItemConfig,
} from "../../../types/page";
import InfoBlockOutputPublisher from "../../../pageRuntime/InfoBlockOutputPublisher";
import { toggleInfoBlockSelection } from "../../../pageRuntime/infoBlockOutputAdapter";
import {
  resolveConditionalColor,
  resolveTemplate,
} from "../../../utils/templateExpressions";
import {
  useGetTableSourceItems,
  useGetWorkflowData,
} from "../../../utils/dynamic";

type InfoBlocksProps = {
  config?: InfoBlocksConfig;
  dataBinding?: DataBinding;
  resolvedParams?: Record<string, unknown>;
  sourceRevision?: string;
  enabled?: boolean;
  componentId?: string;
  outputs?: ComponentOutputDefinition[];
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

const InfoBlocks: React.FC<InfoBlocksProps> = ({
  config,
  dataBinding,
  resolvedParams,
  sourceRevision = "",
  enabled = true,
  componentId,
  outputs = [],
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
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

  const resolvedItems = useMemo<Array<InfoBlockItemConfig & { itemContext?: Record<string, unknown> }>>(() => {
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
        title: resolveTemplate(dynamicItem.title || "", dataItem),
        value: resolveTemplate(dynamicItem.value || "", dataItem),
        footer: resolveTemplate(dynamicItem.footer || "", dataItem),
        color,
        titleColorRules: dynamicItem.titleColorRules,
        footerColorRules: dynamicItem.footerColorRules,
        itemContext: dataItem,
      };
    });
  }, [isDynamic, config?.items, config?.dynamicItem, config?.dynamicLimit, source, workflowData, payload?.items]);

  if (resolvedItems.length === 0) return null;

  return (
    <>
      {componentId && outputs.length > 0 && (
        <InfoBlockOutputPublisher
          componentId={componentId}
          outputs={outputs}
          selectedItem={
            selectedIndex === null ? undefined : resolvedItems[selectedIndex]
          }
        />
      )}
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))",
        }}
      >
      {resolvedItems.map((item, index) => {
        const itemContext = item.itemContext || context;
        const color = item.color?.trim();
        const titleColor = resolveConditionalColor(
          item.titleColorRules,
          itemContext,
        );
        const footerColor = resolveConditionalColor(
          item.footerColorRules,
          itemContext,
        );
        const interactive = Boolean(componentId && outputs.length > 0);
        const selected = selectedIndex === index;
        return (
          <button
            type="button"
            key={`${item.title || "info-block"}-${index}`}
            aria-pressed={interactive ? selected : undefined}
            disabled={!interactive}
            onClick={() =>
              setSelectedIndex((current) =>
                toggleInfoBlockSelection(current, index, item),
              )
            }
            className={`group relative min-h-[86px] overflow-hidden rounded-xl border bg-[var(--ui-page-surface,#fff)] px-4.5 py-4 text-left shadow-xs transition-[border-color,box-shadow,transform] duration-200 ${
              selected
                ? "border-neutral-500 ring-2 ring-neutral-300"
                : "border-[var(--ui-page-border,#e5e5e5)]"
            } ${
              interactive
                ? "cursor-pointer hover:border-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2"
                : "cursor-default"
            }`}
            >
            {color && (
              <span
                aria-hidden="true"
                className="absolute right-4 top-4 h-2 w-2 rounded-full"
                style={{ backgroundColor: color }}
              />
            )}
            <div className="flex h-full min-w-0 flex-col justify-between gap-1.5">
              <div
                className={`truncate text-sm font-medium text-[var(--ui-page-muted,#737373)] ${color ? "pr-5" : ""}`}
                style={titleColor ? { color: titleColor } : undefined}
              >
                {resolveTemplate(item.title, itemContext)}
              </div>
              <div className="truncate text-2xl font-semibold leading-8 tracking-tight text-[var(--ui-page-title,#171717)]">
                {resolveTemplate(item.value, itemContext)}
              </div>
              <div
                className="truncate text-xs leading-4 text-[var(--ui-page-muted,#737373)]"
                style={footerColor ? { color: footerColor } : undefined}
              >
                {resolveTemplate(item.footer, itemContext)}
              </div>
            </div>
          </button>
        );
      })}
      </div>
    </>
  );
};

export default InfoBlocks;
