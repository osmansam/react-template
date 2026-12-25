import { useState } from "react";
import { GeneralContextProvider } from "../context/General.context";
import MonthYearInput from "../components/panelComponents/FormElements/MonthYearInput";
import GenericTable from "../components/panelComponents/Tables/GenericTable";
import { Caption, H1, H2, P1, Subtitle1 } from "../components/panelComponents/Typography";
import { PageThemeScope, TableThemeScope, UI_THEME_PRESETS, type ThemePreset } from "../ui-theme";
import "./ui-theme-preview.css";
const initialRows = [
  { _id: "1", name: "Acme Studio", owner: "Alex Morgan", status: "Active", revenue: "$24,800" },
  { _id: "2", name: "Northstar Labs", owner: "Jordan Lee", status: "Review", revenue: "$18,250" },
  { _id: "3", name: "Forma Collective", owner: "Sam Rivera", status: "Active", revenue: "$12,400" },
  { _id: "4", name: "Oak & Field", owner: "Taylor Chen", status: "Pending", revenue: "$9,600" },
];
const columns = [ { key: "Account", isSortable: true }, { key: "Owner", isSortable: true }, { key: "Status", isSortable: true }, { key: "Revenue", isSortable: true } ];
const rowKeys = [{ key: "name" as const }, { key: "owner" as const }, { key: "status" as const, node: (row: typeof initialRows[number]) => <span className="ui-table-chip">{row.status}</span> }, { key: "revenue" as const }];
function Example({ preset, title }: { preset: ThemePreset; title: string }) {
  const [period, setPeriod] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(initialRows);
  const [active, setActive] = useState<string | number>("1");
  return <GenericTable theme={{ preset, table: preset === "minimal" ? { stickyHeader: false, zebra: false, sortStyle: "subtle" } : undefined }} title={title} columns={columns} rows={rows} rowKeys={rowKeys} isActionsActive={false}
    filters={preset === "modern" ? [{ isUpperSide: true, label: "Period", node: <MonthYearInput value={period} onChange={setPeriod} /> }] : undefined}
    isSelectionEnabled isDraggable onDragEnter={(dragged: typeof initialRows[number], target: typeof initialRows[number]) => {
      const next = rows.filter(row => row._id !== dragged._id); next.splice(next.findIndex(row => row._id === target._id), 0, dragged); setRows(next);
    }}
    activeRecordId={active} onRecordActivate={setActive} currentPage={page} setCurrentPage={setPage}
    isExcel onExcelExport={() => { /* Preview only; no production data. */ }} />;
}
export default function UIThemePreview() {
  const [preset, setPreset] = useState<ThemePreset>("modern");
  return <GeneralContextProvider><PageThemeScope theme={{ preset, page: { maxWidth: "96rem" }, table: { sortStyle: "outlined" } }}>
    <main className="ui-preview-main">
      <header className="ui-preview-heading"><div><Caption>ADMIN DESIGN SYSTEM / LOCAL PREVIEW</Caption><H1>A considered view of your data.</H1><Subtitle1>Independent page, table, and typography themes. Real table controls, sample data.</Subtitle1><a href="#typography">Typography tokens</a></div>
        <label className="ui-preview-picker">Page preset <select aria-label="Page preset" value={preset} onChange={e => setPreset(e.target.value as ThemePreset)}>{Object.keys(UI_THEME_PRESETS).map(name => <option key={name}>{name}</option>)}</select></label>
      </header>
      <section className="ui-preview-section"><H2>One page. Two distinct tables.</H2><P1>Search, sort, select, and activate records independently. Keyboard focus stays visible.</P1>
        <div className="ui-preview-pair"><Example preset="modern" title="Client portfolio" /><Example preset="night" title="Night operations" /></div>
      </section>
      <section className="ui-preview-section"><H2>Preset collection</H2><div className="ui-preview-pair"><Example preset="executive" title="Executive overview" /><Example preset="compact" title="Compact workspace" /></div><Example preset="minimal" title="Minimal directory" /></section>
      <section id="typography" className="ui-preview-section"><H2>Typography, independently</H2><div className="ui-preview-pair">
        <TableThemeScope theme={{ typography: { heading: { fontFamily: "Georgia, serif" }, body: { fontFamily: "Georgia, serif" } } }}><article className="ui-page-surface"><Caption>EDITORIAL</Caption><H2>A quieter hierarchy</H2><P1>Type families, sizes, weight, spacing, and case are individual tokens.</P1><P1 className="text-sm font-bold">This instance keeps its text-sm font-bold override.</P1></article></TableThemeScope>
        <TableThemeScope theme={{ table: { inputText: "#115e59", inputBackground: "#f3f6fa" }, typography: { body: { fontFamily: "Consolas, monospace" }, mono: { fontFamily: '"Courier New", monospace' } } }}><article className="ui-page-surface"><Caption>TECHNICAL</Caption><H2>Built for precision</H2><P1>Body and table typography can change without affecting the page title.</P1><input aria-label="Token input" defaultValue="Scoped control" /><code>theme.table.cellPaddingY = "0.375rem"</code></article></TableThemeScope>
      </div></section>
      <TableThemeScope><GenericTable title="An empty state with purpose" rows={[]} columns={columns} rowKeys={rowKeys} isActionsActive={false} /></TableThemeScope>
    </main>
  </PageThemeScope></GeneralContextProvider>;
}
