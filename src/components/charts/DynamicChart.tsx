/* eslint-disable @typescript-eslint/no-explicit-any */
import { lazy, Suspense, useMemo, type ReactNode } from "react";
import { useUITheme } from "../../ui-theme";
import { CHART_COLORS, CHART_SEQUENCE, CHART_THEME } from "./chartTheme";
import { useGetPipeline, useGetWorkflowData } from "../../utils/dynamic";

export type ChartType =
  | "bar"
  | "line"
  | "pie"
  | "area"
  | "radar"
  | "heatmap"
  | "scatter"
  | "funnel"
  | "sankey"
  | "sunburst"
  | "treemap"
  | "calendar"
  | "chord"
  | "network"
  | "stream"
  | "waffle"
  | "bump"
  | "circle-packing";

export interface ChartConfig {
  type: ChartType; // Chart type is passed from component type
  schemaName?: string; // Optional when using dataBinding
  pipelineName?: string; // Optional when using dataBinding
  title?: string;
  height?: number;
  width?: string;
  additionalParams?: Record<string, unknown>;
  chartOptions?: Record<string, unknown>; // Nivo-specific options
  dataBinding?: {
    kind: "schema" | "pipeline" | "workflow" | "api";
    schemaName?: string;
    pipelineName?: string;
    workflowName?: string;
    apiEndpoint?: string;
    params?: Record<string, unknown>;
  };
}

interface DynamicChartProps {
  config: ChartConfig;
  resolvedParams?: Record<string, unknown>;
  sourceRevision?: string;
  enabled?: boolean;
}

// Chart component mapping - dynamically import Nivo components
const getChartComponent = (type: ChartType) => {
  switch (type) {
    case "bar":
      return lazy(() =>
        import("@nivo/bar").then((mod) => ({
          default: mod.ResponsiveBar,
        }))
      );
    case "line":
      return lazy(() =>
        import("@nivo/line").then((mod) => ({
          default: mod.ResponsiveLine,
        }))
      );
    case "pie":
      return lazy(() =>
        import("@nivo/pie").then((mod) => ({
          default: mod.ResponsivePie,
        }))
      );
    case "area":
      return lazy(() =>
        import("@nivo/bump").then((mod) => ({
          default: mod.ResponsiveAreaBump,
        }))
      );
    case "radar":
      return lazy(() =>
        import("@nivo/radar").then((mod) => ({
          default: mod.ResponsiveRadar,
        }))
      );
    case "heatmap":
      return lazy(() =>
        import("@nivo/heatmap").then((mod) => ({
          default: mod.ResponsiveHeatMap,
        }))
      );
    case "scatter":
      return lazy(() =>
        import("@nivo/scatterplot").then((mod) => ({
          default: mod.ResponsiveScatterPlot,
        }))
      );
    case "funnel":
      return lazy(() =>
        import("@nivo/funnel").then((mod) => ({
          default: mod.ResponsiveFunnel,
        }))
      );
    case "sankey":
      return lazy(() =>
        import("@nivo/sankey").then((mod) => ({
          default: mod.ResponsiveSankey,
        }))
      );
    case "sunburst":
      return lazy(() =>
        import("@nivo/sunburst").then((mod) => ({
          default: mod.ResponsiveSunburst,
        }))
      );
    case "treemap":
      return lazy(() =>
        import("@nivo/treemap").then((mod) => ({
          default: mod.ResponsiveTreeMap,
        }))
      );
    case "calendar":
      return lazy(() =>
        import("@nivo/calendar").then((mod) => ({
          default: mod.ResponsiveCalendar,
        }))
      );
    case "chord":
      return lazy(() =>
        import("@nivo/chord").then((mod) => ({
          default: mod.ResponsiveChord,
        }))
      );
    case "network":
      return lazy(() =>
        import("@nivo/network").then((mod) => ({
          default: mod.ResponsiveNetwork,
        }))
      );
    case "stream":
      return lazy(() =>
        import("@nivo/stream").then((mod) => ({
          default: mod.ResponsiveStream,
        }))
      );
    case "waffle":
      return lazy(() =>
        import("@nivo/waffle").then((mod) => ({
          default: mod.ResponsiveWaffle,
        }))
      );
    case "bump":
      return lazy(() =>
        import("@nivo/bump").then((mod) => ({
          default: mod.ResponsiveBump,
        }))
      );
    case "circle-packing":
      return lazy(() =>
        import("@nivo/circle-packing").then((mod) => ({
          default: mod.ResponsiveCirclePacking,
        }))
      );
    default:
      return null;
  }
};

const axis = { tickSize: 0, tickPadding: 10, tickRotation: 0 };

// Default configurations for each chart type. Room for a legend is reserved
// only when the author configured one; authored options always win.
const getDefaultConfig = (
  type: ChartType,
  dark: boolean,
  hasLegend: boolean,
  seriesCount: number,
): Record<string, unknown> => {
  const colors = dark ? CHART_COLORS.dark : CHART_COLORS.light;
  const base = { theme: CHART_THEME };
  const plotMargin = { top: 16, right: hasLegend ? 130 : 24, bottom: 40, left: 52 };

  switch (type) {
    case "bar":
      return {
        ...base,
        colors,
        margin: plotMargin,
        padding: 0.45,
        innerPadding: 2,
        borderRadius: 4,
        valueScale: { type: "linear" },
        indexScale: { type: "band", round: true },
        axisBottom: axis,
        axisLeft: { ...axis, tickValues: 5 },
        gridYValues: 5,
        labelTextColor: "#ffffff",
        labelSkipWidth: 24,
        labelSkipHeight: 20,
      };
    case "line": {
      const needsLegend = !hasLegend && seriesCount > 1;
      return {
        ...base,
        colors,
        margin: { ...plotMargin, bottom: needsLegend ? 68 : 40 },
        xScale: { type: "point" },
        yScale: { type: "linear", min: "auto", max: "auto" },
        axisBottom: axis,
        axisLeft: { ...axis, tickValues: 5 },
        enableGridX: false,
        gridYValues: 5,
        lineWidth: 2,
        pointSize: 8,
        pointBorderWidth: 2,
        pointColor: { from: "series.color" },
        pointBorderColor: "var(--ui-page-surface, #ffffff)",
        useMesh: true,
        ...(needsLegend
          ? {
              legends: [
                {
                  anchor: "bottom-left",
                  direction: "row",
                  translateY: 64,
                  itemWidth: 96,
                  itemHeight: 16,
                  symbolSize: 8,
                  symbolShape: "circle",
                },
              ],
            }
          : {}),
      };
    }
    case "pie":
      return {
        ...base,
        colors,
        margin: { top: 28, right: 88, bottom: 28, left: 88 },
        innerRadius: 0.66,
        padAngle: 1.2,
        cornerRadius: 3,
        activeOuterRadiusOffset: 4,
        enableArcLabels: false,
        arcLinkLabel: (slice: { id: string | number; value: number }) =>
          `${slice.id} (${slice.value})`,
        arcLinkLabelsTextColor: "var(--ui-page-text, #171717)",
        arcLinkLabelsColor: { from: "color" },
        arcLinkLabelsThickness: 1.5,
        arcLinkLabelsDiagonalLength: 10,
        arcLinkLabelsStraightLength: 10,
      };
    case "radar":
      return {
        ...base,
        colors,
        margin: { top: 48, right: 80, bottom: 32, left: 80 },
        curve: "linearClosed",
        fillOpacity: 0.1,
        gridShape: "linear",
      };
    case "heatmap":
      return {
        ...base,
        margin: { top: 60, right: 90, bottom: 60, left: 90 },
        colors: { type: "sequential", colors: [CHART_SEQUENCE[0], CHART_SEQUENCE[3]] },
        axisTop: { ...axis, tickRotation: -90 },
        axisLeft: axis,
      };
    case "calendar":
      return {
        ...base,
        margin: { top: 32, right: 24, bottom: 40, left: 32 },
        emptyColor: "var(--ui-table-chip-background, #f5f5f5)",
        yearSpacing: 40,
        monthBorderColor: "var(--ui-page-surface, #ffffff)",
        dayBorderWidth: 2,
        dayBorderColor: "var(--ui-page-surface, #ffffff)",
        colors: CHART_SEQUENCE.slice(0, 4),
        legends: [
          {
            anchor: "bottom-right",
            direction: "row",
            translateY: 36,
            itemCount: 4,
            itemWidth: 42,
            itemHeight: 36,
            itemsSpacing: 14,
            itemDirection: "right-to-left",
          },
        ],
      };
    case "funnel":
    case "sankey":
    case "sunburst":
    case "treemap":
    case "circle-packing":
      return { ...base, colors, margin: { top: 16, right: hasLegend ? 130 : 24, bottom: 24, left: 24 } };
    default:
      return { ...base, colors, margin: { top: 24, right: 130, bottom: 48, left: 60 } };
  }
};

const ChartCard = ({ title, height, width, children }: {
  title?: string;
  height: number;
  width: string;
  children: ReactNode;
}) => (
  <section className="h-full w-full rounded-xl border border-[var(--ui-page-border,#e5e5e5)] bg-[var(--ui-page-surface,#fff)] p-5 shadow-xs">
    {title && (
      <h3 className="mb-4 text-sm font-semibold text-[var(--ui-page-title,#171717)]">{title}</h3>
    )}
    <div className="max-w-full" style={{ height, width }}>{children}</div>
  </section>
);

const ChartMessage = ({ children }: { children: ReactNode }) => (
  <div className="flex h-full items-center justify-center text-sm text-[var(--ui-page-muted,#737373)]">
    <p>{children}</p>
  </div>
);

export default function DynamicChart({
  config,
  resolvedParams,
  sourceRevision = "",
  enabled = true,
}: DynamicChartProps) {
  const {
    type,
    schemaName: directSchemaName,
    pipelineName: directPipelineName,
    title,
    height = 400,
    width = "100%",
    additionalParams,
    chartOptions = {},
    dataBinding,
  } = config;
  const dark = useUITheme()?.theme.mode === "dark";

  // Extract schema and pipeline name from either direct props or dataBinding
  const schemaName = dataBinding?.schemaName || directSchemaName || "";
  const pipelineName = dataBinding?.pipelineName || directPipelineName || "";

  // IMPORTANT: If params contains chart config (indexBy, keys, etc.), extract them
  // These should go to chartOptions, not be passed to the pipeline
  const params = dataBinding?.params || additionalParams;
  const paramsObj = (params as Record<string, any>) || {};

  // Extract chart-specific params from pipeline params
  const { indexBy, keys, axisBottom, axisLeft, margin, ...pipelineParams } =
    paramsObj;

  const mergedChartOptions = useMemo<Record<string, any>>(
    () => ({
      ...(indexBy !== undefined ? { indexBy } : {}),
      ...(keys !== undefined ? { keys } : {}),
      ...(axisBottom !== undefined ? { axisBottom } : {}),
      ...(axisLeft !== undefined ? { axisLeft } : {}),
      ...(margin !== undefined ? { margin } : {}),
      ...chartOptions,
    }),
    [axisBottom, axisLeft, chartOptions, indexBy, keys, margin],
  );

  const isWorkflow = dataBinding?.kind === "workflow";

  // Fetch data from pipeline (only pass non-chart params)
  const pipelineData = useGetPipeline<unknown>(
    isWorkflow ? "" : schemaName,
    isWorkflow ? "" : pipelineName,
    !isWorkflow && Object.keys(pipelineParams).length > 0
      ? pipelineParams
      : undefined,
    resolvedParams,
    sourceRevision,
    enabled && !isWorkflow,
  );

  const workflowData = useGetWorkflowData<unknown>(
    isWorkflow
      ? {
          schemaName,
          workflowName: dataBinding?.workflowName || "",
          params: pipelineParams,
        }
      : {},
    resolvedParams,
    sourceRevision,
    enabled && isWorkflow,
  );

  const data = useMemo(() => {
    const rawData = isWorkflow ? workflowData : pipelineData;
    if (!rawData) return null;
    if (Array.isArray(rawData)) return rawData;
    if (typeof rawData === "object") {
      const arrayField =
        (rawData as any).items ||
        (rawData as any).data ||
        (rawData as any).list;
      if (Array.isArray(arrayField)) return arrayField;
      return [rawData];
    }
    return null;
  }, [isWorkflow, pipelineData, workflowData]);

  // Get the chart component dynamically
  const ChartComponent = useMemo(() => getChartComponent(type), [type]);

  // Merge default config with custom options
  const finalConfig = useMemo(() => {
    const defaultConfig = getDefaultConfig(
      type,
      dark,
      Array.isArray(mergedChartOptions.legends) && mergedChartOptions.legends.length > 0,
      Array.isArray(data) ? data.length : 0,
    );
    let config = { ...defaultConfig, ...mergedChartOptions };

    // Special handling for calendar chart - extract date range from data
    if (type === "calendar" && data && Array.isArray(data) && data.length > 0) {
      // Extract dates from data if not provided in chartOptions
      if (!config.from || !config.to) {
        const dates = data
          .map(
            (d: unknown) =>
              (d as { day?: string; date?: string }).day ||
              (d as { day?: string; date?: string }).date
          )
          .filter(Boolean)
          .sort();

        if (dates.length > 0) {
          config = {
            ...config,
            from: config.from || dates[0],
            to: config.to || dates[dates.length - 1],
          };
        }
      }
    }

    return config;
  }, [type, mergedChartOptions, data, dark]);

  if (!data || (Array.isArray(data) && data.length === 0)) {
    return (
      <ChartCard title={title} height={height} width={width}>
        <ChartMessage>No data available</ChartMessage>
      </ChartCard>
    );
  }

  if (!ChartComponent) {
    return (
      <ChartCard title={title} height={height} width={width}>
        <ChartMessage>Unsupported chart type: {type}</ChartMessage>
      </ChartCard>
    );
  }

  return (
    <ChartCard title={title} height={height} width={width}>
      <Suspense fallback={<ChartMessage>Loading chart...</ChartMessage>}>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {/* @ts-expect-error - Nivo chart props have complex union types that are too complex for TypeScript */}
        <ChartComponent data={data as any} {...finalConfig} />
      </Suspense>
    </ChartCard>
  );
}
