import { useEffect, useMemo, useState } from "react";
import { NoticePanel } from "../pageRuntime/ComponentRequestBoundary";
import { useTenantProject } from "../hooks/useTenantProject";
import type { DataBinding } from "../types/page";
import { useDynamicCrud, useGetTableSourceItems, useGetWorkflowData } from "../utils/dynamic";
import DashboardBlockView from "./DashboardBlockView";
import { readField, rowsFrom, type DashboardBlockConfig, type DashboardRow } from "./types";

interface DashboardBlockProps {
  title?: string;
  config?: DashboardBlockConfig;
  /** True when a page-level request feeds this block. */
  connected?: boolean;
  dataBinding?: DataBinding;
  resolvedParams?: Record<string, unknown>;
  sourceRevision?: string;
}

interface Move { lane: string; saving: boolean }

export default function DashboardBlock({
  title, config, connected = false, dataBinding, resolvedParams, sourceRevision = "",
}: DashboardBlockProps) {
  const { buildPath } = useTenantProject();
  const usesData = !!config && config.variant !== "hero";
  const source = !usesData ? "static" : connected ? dataBinding?.kind || "schema" : config.source;
  const isWorkflow = source === "workflow";
  const isTable = !isWorkflow && source !== "static";
  const limit = Math.min(500, Math.max(1, Number(config?.limit) || 100));
  const binding = {
    kind: dataBinding?.kind as "schema" | "pipeline" | "workflow" | undefined,
    schemaName: dataBinding?.schemaName,
    pipelineName: dataBinding?.pipelineName,
    workflowName: dataBinding?.workflowName,
    params: dataBinding?.params,
  };

  const page = useGetTableSourceItems<DashboardRow>(
    1, limit, isTable ? binding : {}, {}, resolvedParams, sourceRevision, isTable,
  );
  const workflow = useGetWorkflowData<unknown>(
    isWorkflow ? binding : {}, resolvedParams, sourceRevision, isWorkflow,
  );
  const loaded = isWorkflow ? workflow : page;

  const rows = useMemo(
    () => source === "static" ? config?.rows ?? [] : rowsFrom(loaded),
    [config?.rows, loaded, source],
  );

  // Moved cards change place at once; the saved rows take over when they arrive.
  const [moves, setMoves] = useState<Record<string, Move>>({});
  useEffect(() => {
    setMoves((current) => {
      const saving = Object.entries(current).filter(([, move]) => move.saving);
      return saving.length === Object.keys(current).length ? current : Object.fromEntries(saving);
    });
  }, [rows]);

  const schemaName = dataBinding?.schemaName || "";
  const { updateMutation } = useDynamicCrud<DashboardRow & { _id: string }>(schemaName);
  const laneField = config?.fields?.lane;
  // Only plain text stages can be written back; a linked record would be overwritten by its name.
  const canMove = config?.variant === "kanban" && !!config.options?.allowMove && source === "schema" &&
    !!schemaName && !!laneField && !laneField.includes(".") &&
    rows.every((row) => typeof row._id === "string" && ["string", "undefined"].includes(typeof (readField(row, laneField) ?? undefined)));

  const moveCard = async (row: DashboardRow, lane: string) => {
    const id = String(row._id);
    if (!laneField || moves[id]?.saving) return;
    setMoves((current) => ({ ...current, [id]: { lane, saving: true } }));
    try {
      await updateMutation.mutateAsync({ id, updates: { [laneField]: lane } });
      setMoves((current) => ({ ...current, [id]: { lane, saving: false } }));
    } catch {
      // The mutation shows the reason; the card goes back to its saved stage.
      setMoves((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== id)));
    }
  };

  const shownRows = useMemo(
    () => laneField && Object.keys(moves).length
      ? rows.map((row) => moves[String(row._id)] ? { ...row, [laneField]: moves[String(row._id)].lane } : row)
      : rows,
    [laneField, moves, rows],
  );

  if (!config) return <NoticePanel>This block has not been set up yet.</NoticePanel>;
  if (source !== "static" && loaded === undefined) {
    if (!connected && !schemaName) return <NoticePanel>Choose a data source for this block.</NoticePanel>;
    // Loading and failure messages, with a retry, are shown above the block by the page.
    return (
      <div className="db-block">
        <section className="db-card">
          {title && <header className="db-card__head"><h3>{title}</h3></header>}
          <p className="db-empty">Data is not available yet</p>
        </section>
      </div>
    );
  }

  return (
    <DashboardBlockView
      title={title}
      config={config}
      rows={shownRows}
      onMove={canMove ? moveCard : undefined}
      resolveHref={buildPath}
    />
  );
}
