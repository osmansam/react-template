import { FaChevronDown, FaChevronUp } from "react-icons/fa6";
import { GoPlusCircle } from "react-icons/go";
import { ActionType, ColumnType, RowKeyType } from "../../shared/types";
import EnterpriseCheckbox from "../EnterpriseCheckbox";
import { OutsideSortProps, SortConfig } from "./types";

type TableHeaderProps<T> = {
  hasSelectionActions: boolean;
  isSelectionActive: boolean;
  allVisibleSelected: boolean;
  selectedRows: T[];
  setSelectedRows: (rows: T[]) => void;
  currentRows: T[];
  isCollapsible: boolean;
  usedColumns?: ColumnType[];
  usedRowKeys: RowKeyType<T>[];
  actions?: ActionType<T>[];
  isActionsActive: boolean;
  isActionsAtFront?: boolean;
  outsideSortProps?: OutsideSortProps;
  sortConfig: SortConfig | null;
  sortRows: (key: string, direction: "ascending" | "descending") => void;
  t: (key: string) => string;
};

export const TableHeader = <T,>({
  hasSelectionActions, isSelectionActive, allVisibleSelected, selectedRows, setSelectedRows,
  currentRows, isCollapsible, usedColumns, usedRowKeys, actions, isActionsActive,
  isActionsAtFront = false, outsideSortProps, sortConfig, sortRows, t,
}: TableHeaderProps<T>) => (
  <thead><tr>
    {hasSelectionActions && isSelectionActive && <th scope="col" className="ui-table-check-cell">
      <EnterpriseCheckbox label={t("Select all rows")} checked={allVisibleSelected}
        indeterminate={selectedRows.length > 0 && !allVisibleSelected}
        onChange={() => setSelectedRows(allVisibleSelected ? [] : currentRows)} />
    </th>}
    {isCollapsible && <th scope="col" aria-label={t("Expand row")} className="ui-table-check-cell" />}
    {usedColumns?.map((column, index) => {
      if (column.node) return column.node();
      const rowKey = usedRowKeys[index - (isActionsAtFront && actions && isActionsActive ? 1 : 0)];
      const external = outsideSortProps && column.correspondingKey ? outsideSortProps : undefined;
      const active = external ? external.filterPanelFormElements.sort === column.correspondingKey : sortConfig?.key === rowKey?.key;
      const direction = external ? (external.filterPanelFormElements.asc === 1 ? "ascending" : "descending") : sortConfig?.direction;
      // Existing external sort starts descending; local sort starts ascending.
      const next = active && direction === "ascending" ? "descending" : active ? "ascending" : external ? "descending" : "ascending";
      const sortable = Boolean(external || (column.isSortable && !outsideSortProps && rowKey));
      return <th key={index} scope="col" aria-sort={sortable ? active ? direction : "none" : undefined} className={`ui-table-header-cell ${column.generalColumnClassName || ""}`}>
        <div className={`ui-table-header-label ${column.className || ""} ${actions && isActionsActive && index === (isActionsAtFront ? 0 : usedColumns.length - 1) ? "mx-auto justify-center" : ""}`}>
          {column.isAddable && <button type="button" onClick={() => column.onClick?.()} aria-label={`${t("Add")} ${column.label ?? column.key}`} className="ui-sort-button"><GoPlusCircle aria-hidden="true" /></button>}
          <span className="select-none">{column.label ?? column.key}</span>
          {sortable && <button type="button" className="ui-sort-button" aria-pressed={active} aria-label={t(next === "ascending" ? "Sort ascending" : "Sort descending")}
            onClick={() => {
              if (external) external.setFilterPanelFormElements({ ...external.filterPanelFormElements, sort: column.correspondingKey!, asc: next === "ascending" ? 1 : 0 });
              else if (rowKey) sortRows(String(rowKey.key), next);
            }}>{active && direction === "ascending" ? <FaChevronUp aria-hidden="true" /> : <FaChevronDown aria-hidden="true" />}</button>}
        </div>
      </th>;
    })}
  </tr></thead>
);
