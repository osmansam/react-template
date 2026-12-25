import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  TableStateScope,
  useTableContext as useGeneralContext,
} from "../../../context/TableState.context";
import { DEFAULT_DATE_FORMAT, RowPerPageEnum } from "../../../types";
import type { TableDateFormat } from "../../../types/page";
import { formatTableDate } from "../../../utils/tableDateFormat";
import { useTabPanelContext } from "../TabPanel/UnifiedTabPanel";
import FilterPanel from "./FilterPanel";
import { TableBodyRows } from "./genericTable/TableBodyRows";
import { TableHeader } from "./genericTable/TableHeader";
import { TableModals } from "./genericTable/TableModals";
import { TablePaginationFooter } from "./genericTable/TablePaginationFooter";
import { TableSearchBar } from "./genericTable/TableSearchBar";
import { TableToolbar } from "./genericTable/TableToolbar";
import { GenericTableProps } from "./genericTable/types";
import { useExcelUpload } from "./genericTable/useExcelUpload";
import { useTableData } from "./genericTable/useTableData";
import { useTableInteractions } from "./genericTable/useTableInteractions";
import { TableThemeScope } from "../../../ui-theme";

type Props<T> = GenericTableProps<T>;

const GenericTable = <T,>({
  searchPlaceholder,
  rows,
  columns,
  rowKeys,
  actions,
  title,
  addButton,
  filters,
  imageHolder,
  addCollapsible,
  isActionsActive = true,
  isDraggable = false,
  filterPanel,
  isColumnFilter = true,
  collapsibleActions,
  onDragEnter,
  outsideSortProps,
  outsideSearchProps,
  isSearch = true,
  isExcel = false,
  isCollapsible = false,
  isToolTipEnabled = false,
  isPagination = true,
  isRowsPerPage = true,
  isActionsAtFront = false,
  isCollapsibleCheckActive = true,
  rowsPerPageValue,
  onRowsPerPageChange,
  rowsPerPageOptions = [
    RowPerPageEnum.FIRST,
    RowPerPageEnum.SECOND,
    RowPerPageEnum.THIRD,
  ],
  searchRowKeys,
  tooltipLimit = 40,
  rowClassNameFunction,
  rowStyleFunction,
  pagination,
  selectionActions,
  isSelectionEnabled = false,
  onVisibleRowIdsChange,
  activeRecordId,
  onRecordActivate,
  showOrientationToggle,
  onExcelUpload,
  dateFormat = DEFAULT_DATE_FORMAT,
  containerFields,
  onExcelExport,
  localSelectedRows,
  localSetSelectedRows,
  localIsSelectionActive,
  localSetIsSelectionActive,
  currentPage = 1,
  setCurrentPage = () => undefined,
}: Props<T>) => {
  const { t } = useTranslation();

  // Helper function to format dates
  const formatDate = (
    value: unknown,
    format?: TableDateFormat,
  ): string | null => {
    return formatTableDate(value, format || (dateFormat as TableDateFormat));
  };

  const {
    rowsPerPage: generalRowsPerPage,
    setRowsPerPage: setGeneralRowsPerPage,
    expandedRows,
    searchQuery,
    setSearchQuery,
    setExpandedRows,
    setSortConfigKey,
    sortConfigKey,
    tableColumns,
    setTableColumns,
    selectedRows: globalSelectedRows,
    setSelectedRows: globalSetSelectedRows,
    isSelectionActive: globalIsSelectionActive,
    setIsSelectionActive: globalSetIsSelectionActive,
    tabOrientation,
    setTabOrientation,
  } = useGeneralContext();

  const rowsPerPage = rowsPerPageValue ?? generalRowsPerPage;
  const setRowsPerPage = onRowsPerPageChange || setGeneralRowsPerPage;

  // Use local selection state if provided, otherwise fall back to global context
  const selectedRows = (
    localSelectedRows !== undefined ? localSelectedRows : globalSelectedRows
  ) as T[];
  const setSelectedRows = (localSetSelectedRows || globalSetSelectedRows) as (
    rows: T[],
  ) => void;
  const isSelectionActive =
    localIsSelectionActive !== undefined
      ? localIsSelectionActive
      : globalIsSelectionActive;
  const setIsSelectionActive =
    localSetIsSelectionActive || globalSetIsSelectionActive;

  const { allowOrientationToggle } = useTabPanelContext();
  const navigate = useNavigate();

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageModalSrc, setImageModalSrc] = useState("");
  const [isColumnActiveModalOpen, setIsColumnActiveModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const hasSelectionActions =
    Boolean(selectionActions?.length) || isSelectionEnabled;

  const {
    sortConfig,
    usedColumns,
    usedRowKeys,
    currentRows,
    usedTotalRows,
    usedTotalPages,
    sortRows,
  } = useTableData({
    title,
    columns,
    rowKeys,
    searchRowKeys,
    rows,
    isActionsAtFront,
    isSearch,
    searchQuery,
    sortConfigKey,
    setSortConfigKey,
    tableColumns,
    setTableColumns,
    isRowsPerPage,
    pagination,
    currentPage,
    rowsPerPage,
    onVisibleRowIdsChange,
  });

  const headerScrollRef = useRef<HTMLDivElement>(null);

  const {
    isExcelMenuOpen,
    setIsExcelMenuOpen,
    uploadInputRef,
    handleUploadExcel,
    handleUploadClick,
  } = useExcelUpload({
    usedColumns,
    usedRowKeys,
    containerFields,
    onExcelUpload,
    t,
  });

  const {
    handleDragStart,
    handleDragOver,
    handleDrop,
    toggleRowExpansion,
    actionOnClick,
    isRowSelected,
    toggleSelectedRow,
    allVisibleSelected,
  } = useTableInteractions({
    onDragEnter,
    setExpandedRows,
    isSelectionActive,
    selectedRows,
    setSelectedRows,
    currentRows,
    navigate,
    t,
  });

  return (
    <div className="ui-table-layout">
      {filterPanel?.isFilterPanelActive && <FilterPanel {...filterPanel} />}
      <div className="ui-table-card">
        <div className="ui-table-inner">
          <TableToolbar
            title={title}
            hasSelectionActions={hasSelectionActions}
            isSelectionActive={isSelectionActive}
            setIsSelectionActive={setIsSelectionActive}
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
            isActionsActive={isActionsActive}
            selectionActions={selectionActions}
            filters={filters}
            isExcel={isExcel}
            onExcelUpload={onExcelUpload}
            onExcelExport={onExcelExport}
            handleUploadExcel={handleUploadExcel}
            handleUploadClick={handleUploadClick}
            uploadInputRef={uploadInputRef}
            isExcelMenuOpen={isExcelMenuOpen}
            setIsExcelMenuOpen={setIsExcelMenuOpen}
            isFilterModalOpen={isFilterModalOpen}
            setIsFilterModalOpen={setIsFilterModalOpen}
            isColumnFilter={isColumnFilter}
            isColumnActiveModalOpen={isColumnActiveModalOpen}
            setIsColumnActiveModalOpen={setIsColumnActiveModalOpen}
            addButton={addButton}
            onActionClick={actionOnClick}
            t={t}
          />
        <TableSearchBar
          isSearch={isSearch}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          setCurrentPage={setCurrentPage}
          searchPlaceholder={searchPlaceholder}
          outsideSearchProps={outsideSearchProps}
          showOrientationToggle={Boolean(
            showOrientationToggle ?? allowOrientationToggle,
          )}
          tabOrientation={tabOrientation}
          setTabOrientation={setTabOrientation}
          hasSelectionActions={hasSelectionActions}
          isSelectionActive={isSelectionActive}
          filters={filters}
          t={t}
        />
          <div className="ui-table-content">
            <div className="ui-table-frame">
              <div ref={headerScrollRef} className="ui-table-scroll" tabIndex={0} role="region" aria-label={title ? `${title} ${t("table scroll area")}` : t("Table scroll area")}>
                <table className="ui-data-table" aria-label={title || t("Records")}>
                  <TableHeader
                    hasSelectionActions={hasSelectionActions}
                    isSelectionActive={isSelectionActive}
                    allVisibleSelected={allVisibleSelected}
                    selectedRows={selectedRows}
                    setSelectedRows={setSelectedRows}
                    currentRows={currentRows}
                    isCollapsible={isCollapsible || !isCollapsibleCheckActive}
                    usedColumns={usedColumns}
                    usedRowKeys={usedRowKeys}
                    actions={actions}
                    isActionsActive={isActionsActive}
                    isActionsAtFront={isActionsAtFront}
                    outsideSortProps={outsideSortProps}
                    sortConfig={sortConfig}
                    sortRows={sortRows}
                    t={t}
                  />
                  <TableBodyRows
                    currentRows={currentRows}
                    expandedRows={expandedRows}
                    isDraggable={isDraggable}
                    activeRecordId={activeRecordId}
                    onRecordActivate={onRecordActivate}
                    handleDragStart={handleDragStart}
                    handleDragOver={handleDragOver}
                    handleDrop={handleDrop}
                    rowClassNameFunction={rowClassNameFunction}
                    rowStyleFunction={rowStyleFunction}
                    hasSelectionActions={hasSelectionActions}
                    isSelectionActive={isSelectionActive}
                    isRowSelected={isRowSelected}
                    toggleSelectedRow={toggleSelectedRow}
                    isCollapsibleCheckActive={isCollapsibleCheckActive}
                    isCollapsible={isCollapsible}
                    toggleRowExpansion={toggleRowExpansion}
                    actions={actions}
                    isActionsAtFront={isActionsAtFront}
                    isActionsActive={isActionsActive}
                    usedRowKeys={usedRowKeys}
                    usedColumns={usedColumns}
                    formatDate={formatDate}
                    tooltipLimit={tooltipLimit}
                    isToolTipEnabled={isToolTipEnabled}
                    imageHolder={imageHolder}
                    onOpenImageModal={(src) => {
                      setImageModalSrc(src);
                      setIsImageModalOpen(true);
                    }}
                    onActionClick={actionOnClick}
                    addCollapsible={addCollapsible}
                    collapsibleActions={collapsibleActions}
                    t={t}
                  />
                </table>
              </div>
            </div>
            {rows.length > 0 && isRowsPerPage && (
              <TablePaginationFooter
                rowsPerPage={rowsPerPage}
                setRowsPerPage={setRowsPerPage}
                rowsPerPageOptions={rowsPerPageOptions}
                usedTotalRows={usedTotalRows}
                usedTotalPages={usedTotalPages}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                setExpandedRows={setExpandedRows}
                isPagination={isPagination}
                t={t}
              />
            )}
          </div>
          <TableModals
            actions={actions}
            selectionActions={selectionActions}
            collapsibleActions={collapsibleActions}
            addButton={addButton}
            addCollapsible={addCollapsible}
            isImageModalOpen={isImageModalOpen}
            imageModalSrc={imageModalSrc}
            onCloseImageModal={() => setIsImageModalOpen(false)}
          />
        </div>
      </div>
    </div>
  );
};

export default function ScopedTable<T>(props: Props<T>) {
  return (
    <TableStateScope>
      <TableThemeScope theme={props.theme}>
        <GenericTable {...props} />
      </TableThemeScope>
    </TableStateScope>
  );
}
