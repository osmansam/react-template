import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  FiActivity, FiAlertTriangle, FiArrowDownRight, FiArrowUpRight, FiBox, FiCheckCircle, FiClock,
  FiCreditCard, FiDatabase, FiDollarSign, FiGlobe, FiHeart, FiMapPin, FiPackage, FiPercent,
  FiServer, FiShield, FiShoppingCart, FiStar, FiTarget, FiTrendingUp, FiTruck, FiUsers, FiZap,
} from "react-icons/fi";
import {
  DASHBOARD_VARIANTS, buildTree, formatValue, readField, safeHref, toNumber, toNumbers, toText, toneOf,
  type DashboardBlockConfig, type DashboardRow, type TreeNode,
} from "./types";
import "./dashboard-blocks.css";

const ICONS = {
  activity: FiActivity, alert: FiAlertTriangle, box: FiBox, check: FiCheckCircle, clock: FiClock,
  card: FiCreditCard, database: FiDatabase, dollar: FiDollarSign, globe: FiGlobe, heart: FiHeart,
  pin: FiMapPin, package: FiPackage, percent: FiPercent, server: FiServer, shield: FiShield,
  cart: FiShoppingCart, star: FiStar, target: FiTarget, trend: FiTrendingUp, truck: FiTruck,
  users: FiUsers, zap: FiZap,
};

const Icon = ({ name }: { name: unknown }) => {
  const Glyph = ICONS[toText(name).toLowerCase() as keyof typeof ICONS];
  return Glyph ? <span className="db-icon" aria-hidden="true"><Glyph /></span> : null;
};

/** Lets keyboard users reach areas that scroll sideways and points that show details. */
const FOCUSABLE = { tabIndex: 0 };

const seriesColor = (index: number) => `var(--db-c${(index % 8) + 1})`;

export interface DashboardBlockViewProps {
  config: DashboardBlockConfig;
  rows: DashboardRow[];
  title?: string;
  /** Present only when cards may be moved. */
  onMove?: (row: DashboardRow, lane: string) => void;
  /** Turns an in-app path such as "/orders" into this project's address. */
  resolveHref?: (path: string) => string;
}

interface LayoutProps extends DashboardBlockViewProps {
  options: NonNullable<DashboardBlockConfig["options"]>;
  get: (row: DashboardRow, slot: string) => unknown;
}

const Card = ({ title, children, className = "", aside }: {
  title?: string; children: ReactNode; className?: string; aside?: ReactNode;
}) => (
  <section className={`db-card ${className}`}>
    {(title || aside) && <header className="db-card__head">{title && <h3>{title}</h3>}{aside}</header>}
    {children}
  </section>
);

const Status = ({ value, tones }: { value: unknown; tones?: LayoutProps["options"]["tones"] }) => {
  const text = toText(value);
  return text ? <span className="db-status" data-tone={toneOf(value, tones)}>{text}</span> : null;
};

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

const Avatar = ({ name }: { name: string }) => {
  const hash = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return <span className="db-avatar" aria-hidden="true" style={{ "--db-tint": seriesColor(hash) } as CSSProperties}>{initials(name)}</span>;
};

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const points = values.map((value, index) =>
    `${((index / (values.length - 1)) * 100).toFixed(2)},${(26 - ((value - min) / span) * 24).toFixed(2)}`);
  return (
    <svg className="db-spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,28 ${points.join(" ")} 100,28`} />
      <polyline points={points.join(" ")} />
    </svg>
  );
}

function Metrics({ rows, title, options, get }: LayoutProps) {
  return (
    <div>
      {title && <h3 className="db-title">{title}</h3>}
      <div className="db-metrics">
        {rows.map((row, index) => {
          const rawDelta = get(row, "delta");
          const delta = toNumber(rawDelta);
          const good = delta === null || delta === 0
            ? "neutral"
            : (delta > 0) === (options.goodDirection !== "down") ? "success" : "danger";
          const status = get(row, "status");
          const tone = status === undefined || status === "" ? undefined : toneOf(status, options.tones);
          return (
            <section key={index} className="db-card db-metric" data-tone={tone}>
              <header><span className="db-metric__label">{toText(get(row, "label"))}</span><Icon name={get(row, "icon")} /></header>
              <p className="db-metric__value">{formatValue(get(row, "value"), options)}</p>
              <footer>
                {delta !== null && (
                  <span className="db-delta" data-tone={good}>
                    {delta > 0 ? <FiArrowUpRight aria-hidden="true" /> : delta < 0 ? <FiArrowDownRight aria-hidden="true" /> : null}
                    {delta > 0 ? "+" : ""}{delta.toLocaleString("en-US", { maximumFractionDigits: 1 })}%
                  </span>
                )}
                <span className="db-muted">{toText(get(row, "caption"))}</span>
              </footer>
              <Sparkline values={toNumbers(get(row, "trend"))} />
            </section>
          );
        })}
      </div>
    </div>
  );
}

const useWidth = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(200, entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
};

const niceScale = (low: number, high: number) => {
  const span = high - low || Math.abs(high) || 1;
  const rough = span / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((unit) => unit * power >= rough) ?? 10) * power;
  const start = Math.floor(low / step) * step;
  const end = Math.ceil(high / step) * step;
  const ticks: number[] = [];
  for (let tick = start; tick <= end + step / 2; tick += step) ticks.push(Number(tick.toPrecision(12)));
  return ticks.length > 1 ? ticks : [start, start + step];
};

const compact = (value: number) =>
  Math.abs(value) >= 10000
    ? value.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })
    : value.toLocaleString("en-US", { maximumFractionDigits: 2 });

function Chart({ rows, title, options, get }: LayoutProps) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const kind = options.chart ?? "line";
  const bars = kind === "bar" || kind === "stackedBar";
  const height = options.height ?? 240;
  const series = (options.series ?? []).slice(0, 8);
  const table = rows.map((row) => ({
    x: toText(get(row, "x")),
    values: series.map((item) => toNumber(readField(row, item.field))),
  }));
  const totals = table.flatMap(({ values }) =>
    kind === "stackedBar"
      ? [values.reduce<number>((sum, v) => sum + Math.max(0, v ?? 0), 0), values.reduce<number>((sum, v) => sum + Math.min(0, v ?? 0), 0)]
      : values.filter((v): v is number => v !== null));
  if (!table.length || !series.length || !totals.length) {
    return <Card title={title}><p className="db-empty">No data yet</p></Card>;
  }

  // Bars and areas are read by size, so their axis always includes zero.
  const zero = bars || kind === "area";
  const ticks = niceScale(
    Math.min(...totals, ...(zero ? [0] : [])),
    Math.max(...totals, ...(zero ? [0] : [])),
  );
  const labels = ticks.map((tick) => `${options.prefix ?? ""}${compact(tick)}${options.suffix ?? ""}`);
  const left = Math.max(...labels.map((label) => label.length)) * 6.5 + 12;
  const plot = { top: 8, right: 8, bottom: 26 };
  const innerWidth = width - left - plot.right;
  const innerHeight = height - plot.top - plot.bottom;
  const low = ticks[0];
  const high = ticks[ticks.length - 1];
  const y = (value: number) => plot.top + innerHeight - ((value - low) / (high - low)) * innerHeight;
  const band = innerWidth / table.length;
  const x = (index: number) =>
    bars ? left + band * (index + 0.5)
      : table.length === 1 ? left + innerWidth / 2 : left + (index / (table.length - 1)) * innerWidth;
  const everyLabel = Math.max(1, Math.ceil((table.length * 58) / innerWidth));
  const barWidth = Math.min(24, (band * 0.62) / (kind === "stackedBar" ? 1 : series.length));
  const pick = (clientX: number, box: DOMRect) => {
    const at = clientX - box.left - left;
    const index = bars ? Math.floor(at / band) : Math.round((at / innerWidth) * (table.length - 1));
    setActive(Math.min(table.length - 1, Math.max(0, index)));
  };

  const bar = (index: number, seriesIndex: number, from: number, to: number, rounded: boolean) => {
    const offset = kind === "stackedBar" ? -barWidth / 2 : (seriesIndex - series.length / 2) * (barWidth + 2);
    const top = Math.min(y(from), y(to));
    const size = Math.max(0, Math.abs(y(from) - y(to)) - (kind === "stackedBar" ? 2 : 0));
    const r = rounded ? Math.min(4, barWidth / 2, size) : 0;
    const bx = x(index) + offset;
    const path = to >= from
      ? `M${bx},${top + size}V${top + r}q0,${-r} ${r},${-r}H${bx + barWidth - r}q${r},0 ${r},${r}V${top + size}Z`
      : `M${bx},${top}V${top + size - r}q0,${r} ${r},${r}H${bx + barWidth - r}q${r},0 ${r},${-r}V${top}Z`;
    return <path key={`${index}-${seriesIndex}`} d={path} fill={seriesColor(seriesIndex)} />;
  };

  const legend = series.length > 1 && (
    <ul className="db-legend">
      {series.map((item, index) => <li key={item.field}><i style={{ background: seriesColor(index) }} />{item.label || item.field}</li>)}
    </ul>
  );

  return (
    <Card title={title} aside={legend}>
      <div
        ref={ref}
        className="db-chart"
        style={{ height }}
        onPointerMove={(event) => pick(event.clientX, event.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setActive(null)}
      >
        <svg width={width} height={height} aria-hidden="true">
          {ticks.map((tick, index) => (
            <g key={tick}>
              <line className="db-grid" x1={left} x2={width - plot.right} y1={y(tick)} y2={y(tick)} />
              <text className="db-axis" x={left - 10} y={y(tick)} dy="0.32em" textAnchor="end">{labels[index]}</text>
            </g>
          ))}
          {table.map((row, index) => index % everyLabel === 0 && (
            <text key={index} className="db-axis" x={x(index)} y={height - 6}
              textAnchor={bars ? "middle" : index === 0 ? "start" : index === table.length - 1 ? "end" : "middle"}>{row.x}</text>
          ))}
          {active !== null && (bars
            ? <rect className="db-band" x={left + band * active} y={plot.top} width={band} height={innerHeight} />
            : <line className="db-cross" x1={x(active)} x2={x(active)} y1={plot.top} y2={plot.top + innerHeight} />)}
          {kind === "bar" && table.map((row, index) => row.values.map((value, s) => value !== null && bar(index, s, 0, value, true)))}
          {kind === "stackedBar" && table.map((row, index) => {
            let up = 0;
            let down = 0;
            const lastUp = row.values.reduce<number>((last, v, s) => ((v ?? 0) > 0 ? s : last), -1);
            return row.values.map((value, s) => {
              if (!value) return null;
              const from = value > 0 ? up : down;
              if (value > 0) up += value; else down += value;
              return bar(index, s, from, from + value, s === lastUp);
            });
          })}
          {!bars && series.map((item, s) => {
            const runs: { index: number; value: number }[][] = [[]];
            table.forEach((row, index) => {
              const value = row.values[s];
              if (value === null) runs.push([]);
              else runs[runs.length - 1].push({ index, value });
            });
            return runs.filter((run) => run.length).map((run, runIndex) => {
              const points = run.map((point) => `${x(point.index)},${y(point.value)}`).join(" ");
              return (
                <g key={`${item.field}-${runIndex}`} style={{ color: seriesColor(s) }}>
                  {kind === "area" && <polygon className="db-area" points={`${x(run[0].index)},${y(Math.max(low, 0))} ${points} ${x(run[run.length - 1].index)},${y(Math.max(low, 0))}`} />}
                  {run.length === 1 ? <circle className="db-dot" cx={x(run[0].index)} cy={y(run[0].value)} r={4} /> : <polyline className="db-line" points={points} />}
                </g>
              );
            });
          })}
          {!bars && active !== null && table[active]?.values.map((value, s) => value !== null && (
            <circle key={s} className="db-dot" style={{ color: seriesColor(s) }} cx={x(active)} cy={y(value)} r={5} />
          ))}
        </svg>
        {active !== null && table[active] && (
          <div className="db-tooltip" style={x(active) > width / 2 ? { right: width - x(active) + 12 } : { left: x(active) + 12 }}>
            <strong>{table[active].x}</strong>
            {series.map((item, s) => (
              <span key={item.field}><i style={{ background: seriesColor(s) }} />{item.label || item.field}<b>{formatValue(table[active].values[s], options)}</b></span>
            ))}
          </div>
        )}
        <table className="db-sr">
          <caption>{title || "Chart data"}</caption>
          <thead><tr><th>Item</th>{series.map((item) => <th key={item.field}>{item.label || item.field}</th>)}</tr></thead>
          <tbody>{table.map((row, index) => <tr key={index}><th>{row.x}</th>{row.values.map((value, s) => <td key={s}>{formatValue(value, options)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </Card>
  );
}

function Table({ rows, title, config, options }: LayoutProps) {
  const columns = options.columns?.length
    ? options.columns
    : Object.keys(rows[0] ?? {}).filter((key) => !key.startsWith("_")).slice(0, 6).map((field) => ({ field, label: field }));
  const statusField = config.fields?.status;
  return (
    <Card title={title} className="db-card--flush">
      <div className="db-scroll">
        <table className="db-table">
          <thead><tr>{columns.map((column) => <th key={column.field}>{column.label || column.field}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {columns.map((column) => {
                  const value = readField(row, column.field);
                  return <td key={column.field}>{column.field === statusField ? <Status value={value} tones={options.tones} /> : typeof value === "number" ? value.toLocaleString("en-US") : toText(value) || "–"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

const NO_LANE = "No stage";

function Kanban({ rows, title, options, get, onMove }: LayoutProps) {
  const [dragged, setDragged] = useState<DashboardRow | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const laneOf = (row: DashboardRow) => toText(get(row, "lane")) || NO_LANE;
  const lanes = [...new Set([...(options.lanes ?? []), ...rows.map(laneOf)])];
  const move = (row: DashboardRow | null, lane: string) => {
    if (row && lane !== NO_LANE && laneOf(row) !== lane) onMove?.(row, lane);
  };
  return (
    <div>
      {title && <h3 className="db-title">{title}</h3>}
      <div className="db-board" role="group" aria-label={title || "Board"} {...FOCUSABLE}>
        {lanes.map((lane) => {
          const cards = rows.map((row, index) => ({ row, index })).filter(({ row }) => laneOf(row) === lane);
          const amounts = cards.map(({ row }) => toNumber(get(row, "amount"))).filter((v): v is number => v !== null);
          return (
            <section
              key={lane}
              className="db-lane"
              aria-label={lane}
              data-over={over === lane || undefined}
              onDragOver={onMove && ((event) => { event.preventDefault(); setOver(lane); })}
              onDragLeave={onMove && ((event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null); })}
              onDrop={onMove && ((event) => { event.preventDefault(); move(dragged, lane); setDragged(null); setOver(null); })}
            >
              <header>
                <h4>{lane}</h4><span className="db-count">{cards.length}</span>
                {amounts.length > 0 && <p className="db-muted">{formatValue(amounts.reduce((sum, v) => sum + v, 0), options)}</p>}
              </header>
              {cards.map(({ row, index }) => {
                const name = toText(get(row, "title"));
                const person = toText(get(row, "person"));
                const amount = get(row, "amount");
                return (
                  <article
                    key={toText(row._id) || index}
                    className="db-ticket"
                    draggable={!!onMove}
                    data-dragging={dragged === row || undefined}
                    onDragStart={onMove && ((event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", name); setDragged(row); })}
                    onDragEnd={onMove && (() => { setDragged(null); setOver(null); })}
                  >
                    <h5>{name || "Untitled"}</h5>
                    {amount !== undefined && amount !== "" && <p className="db-ticket__amount">{formatValue(amount, options)}</p>}
                    {person && <p className="db-person"><Avatar name={person} />{person}</p>}
                    <footer>
                      {toText(get(row, "tag")) && <span className="db-chip">{toText(get(row, "tag"))}</span>}
                      <span className="db-muted">{toText(get(row, "caption"))}</span>
                    </footer>
                    {onMove && (
                      // Shared with the app template, which has no Select component.
                      // eslint-disable-next-line no-restricted-syntax
                      <select aria-label={`Move ${name || "card"} to`} value={lane} onChange={(event) => move(row, event.target.value)}>
                        {lanes.map((option) => <option key={option} disabled={option === NO_LANE}>{option}</option>)}
                      </select>
                    )}
                  </article>
                );
              })}
              {cards.length === 0 && <p className="db-lane__empty">Nothing here</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Progress({ rows, title, options, get }: LayoutProps) {
  const first = toNumber(rows[0] && get(rows[0], "value"));
  return (
    <Card title={title}>
      <ul className="db-progress">
        {rows.map((row, index) => {
          const value = toNumber(get(row, "value")) ?? 0;
          const max = options.funnel ? first : toNumber(get(row, "max")) ?? 100;
          const percent = max && max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
          const label = toText(get(row, "label"));
          return (
            <li key={index}>
              <div><span>{label}</span><Status value={get(row, "status")} tones={options.tones} /><b>{percent.toLocaleString("en-US", { maximumFractionDigits: 1 })}%</b></div>
              <div className="db-bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${percent}%` }} /></div>
              <small className="db-muted">{toText(get(row, "caption")) || (options.funnel ? formatValue(value, options) : "")}</small>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Feed({ rows, title, options, get }: LayoutProps) {
  return (
    <Card title={title}>
      <ul className="db-feed">
        {rows.map((row, index) => (
          <li key={index}>
            <i className="db-dot-mark" data-tone={toneOf(get(row, "status"), options.tones)} aria-hidden="true" />
            <div><p>{toText(get(row, "title"))}</p><small className="db-muted">{toText(get(row, "caption"))}</small></div>
            <div className="db-feed__side">
              {toText(get(row, "badge")) ? <span className="db-status" data-tone={toneOf(get(row, "status"), options.tones)}>{toText(get(row, "badge"))}</span> : <Status value={get(row, "status")} tones={options.tones} />}
              <small className="db-muted">{toText(get(row, "time"))}</small>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Gauge({ rows, title, options, get }: LayoutProps) {
  const parts = rows.map((row, index) => {
    const status = get(row, "status");
    return {
      label: toText(get(row, "label")),
      value: Math.max(0, toNumber(get(row, "value")) ?? 0),
      color: status ? `var(--db-${toneOf(status, options.tones)})` : seriesColor(index),
    };
  });
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const radius = 42;
  const length = 2 * Math.PI * radius;
  const visible = parts.filter((part) => part.value > 0);
  let start = 0;
  return (
    <Card title={title}>
      <div className="db-gauge">
        <div className="db-ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle className="db-track" cx="50" cy="50" r={radius} />
            {visible.map((part, index) => {
              const share = (part.value / total) * length;
              const offset = -start;
              start += share;
              return <circle key={index} cx="50" cy="50" r={radius} stroke={part.color} strokeDashoffset={offset} strokeDasharray={`${Math.max(1, share - (visible.length > 1 ? 1.5 : 0))} ${length}`} />;
            })}
          </svg>
          <p><b>{total ? Math.round(((parts[0]?.value ?? 0) / total) * 100) : 0}%</b><span>{options.centerLabel || parts[0]?.label}</span></p>
        </div>
        <ul className="db-keys">{parts.map((part, index) => <li key={index}><i style={{ background: part.color }} /><span>{part.label}</span><b>{formatValue(part.value, options)}</b></li>)}</ul>
      </div>
    </Card>
  );
}

function OrgChart({ rows, title, get }: LayoutProps) {
  const branch = (nodes: TreeNode[]) => (
    <ul>
      {nodes.map((node, index) => {
        const name = toText(get(node.row, "title")) || "Unnamed";
        return (
          <li key={toText(get(node.row, "id")) || index}>
            <div className="db-node"><Avatar name={name} /><b>{name}</b><small className="db-muted">{toText(get(node.row, "caption"))}</small></div>
            {node.children.length > 0 && branch(node.children)}
          </li>
        );
      })}
    </ul>
  );
  return <Card title={title}><div className="db-scroll db-tree" role="group" aria-label={title || "Org chart"} {...FOCUSABLE}>{branch(buildTree(rows, get))}</div></Card>;
}

function LocationPlot({ rows, title, options, get }: LayoutProps) {
  const points = rows.map((row) => ({
    lat: toNumber(get(row, "lat")), lng: toNumber(get(row, "lng")),
    label: toText(get(row, "label")), value: toNumber(get(row, "value")), status: get(row, "status"),
  })).filter((p): p is typeof p & { lat: number; lng: number } => p.lat !== null && p.lng !== null && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180);
  if (!points.length) return <Card title={title}><p className="db-empty">No locations yet</p></Card>;
  const degrees = (values: number[], limit: number) => {
    const all = niceScale(Math.min(...values) - 1, Math.max(...values) + 1);
    const low = Math.max(-limit, all[0]);
    const high = Math.min(limit, all[all.length - 1]);
    return { low, high, ticks: all.filter((tick) => tick >= low && tick <= high) };
  };
  const lats = degrees(points.map((p) => p.lat), 90);
  const lngs = degrees(points.map((p) => p.lng), 180);
  const place = (value: number, scale: typeof lats) => ((value - scale.low) / (scale.high - scale.low)) * 100;
  const largest = Math.max(1, ...points.map((p) => Math.abs(p.value ?? 0)));
  return (
    <Card title={title}>
      <div className="db-map" style={{ height: options.height ?? 320 }}>
        {lats.ticks.map((tick) => <span key={`a${tick}`} className="db-map__lat" style={{ bottom: `${place(tick, lats)}%` }}><em>{tick}°</em></span>)}
        {lngs.ticks.map((tick) => <span key={`o${tick}`} className="db-map__lng" style={{ left: `${place(tick, lngs)}%` }}><em>{tick}°</em></span>)}
        <ul>
          {points.map((point, index) => {
            const size = point.value === null ? 10 : 8 + 14 * Math.sqrt(Math.abs(point.value) / largest);
            const text = [point.label, point.value === null ? "" : formatValue(point.value, options), toText(point.status)].filter(Boolean).join(" · ");
            return <li key={index} {...FOCUSABLE} data-tone={toneOf(point.status, options.tones)} data-flip={place(point.lng, lngs) > 60 || undefined} aria-label={text || `${point.lat}, ${point.lng}`} style={{ left: `${place(point.lng, lngs)}%`, bottom: `${place(point.lat, lats)}%`, width: size, height: size }}><span>{text}</span></li>;
          })}
        </ul>
      </div>
    </Card>
  );
}

function Hero({ title, options, resolveHref }: LayoutProps) {
  return (
    <section className="db-hero">
      <Icon name={options.icon} />
      <div><h2>{title || "Untitled"}</h2>{options.subtitle && <p>{options.subtitle}</p>}</div>
      <nav aria-label={`${title || "Page"} actions`}>
        {(options.actions ?? []).map((action, index) => {
          const href = safeHref(action.href);
          if (!href || !action.label) return null;
          return <a key={index} data-primary={action.primary || undefined} href={href.startsWith("/") && resolveHref ? resolveHref(href) : href}>{action.label}</a>;
        })}
      </nav>
    </section>
  );
}

const LAYOUTS = {
  metrics: Metrics, chart: Chart, table: Table, kanban: Kanban, progress: Progress,
  feed: Feed, gauge: Gauge, orgChart: OrgChart, map: LocationPlot, hero: Hero,
};

export default function DashboardBlockView(props: DashboardBlockViewProps) {
  const { config, rows, title } = props;
  const get = useMemo(
    () => (row: DashboardRow, slot: string) => readField(row, config.fields?.[slot]),
    [config.fields],
  );
  const Layout = LAYOUTS[config.variant];
  const info = DASHBOARD_VARIANTS[config.variant];
  if (!Layout || !info) return <div className="db-block"><Card title={title}><p className="db-empty">This block type is not supported.</p></Card></div>;
  const missing = info.slots.filter((slot) => slot.required && !config.fields?.[slot.key]);
  return (
    <div className="db-block">
      {missing.length > 0
        ? <Card title={title}><p className="db-empty">Choose a field for: {missing.map((slot) => slot.label).join(", ")}</p></Card>
        : config.variant !== "hero" && rows.length === 0 && !(config.variant === "kanban" && config.options?.lanes?.length)
          ? <Card title={title}><p className="db-empty">No data yet</p></Card>
          : <Layout {...props} options={config.options ?? {}} get={get} />}
    </div>
  );
}
