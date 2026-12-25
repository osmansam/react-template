import React, { Dispatch, RefObject, SetStateAction, useRef } from "react";
import { FaFileExcel, FaFileUpload } from "react-icons/fa";
import { PiFadersHorizontal } from "react-icons/pi";
import { RiFilter3Line } from "react-icons/ri";
import { GenericButton } from "../../FormElements/GenericButton";
import { H4 } from "../../Typography";
import { ActionType, FilterType } from "../../shared/types";
import ColumnActiveModal from "../ColumnActiveModal";
import IconButton from "../IconButton";
import SelectionToggleButton from "../SelectionToggleButton";
import { TableActionButtons } from "./TableActionButtons";
import { TableFilterList } from "./TableFilterList";

type TableToolbarProps<T> = {
  title?: string;
  hasSelectionActions: boolean;
  isSelectionActive: boolean;
  setIsSelectionActive: (isActive: boolean) => void;
  selectedRows: T[];
  setSelectedRows: (rows: T[]) => void;
  isActionsActive: boolean;
  selectionActions?: ActionType<T>[];
  filters?: FilterType[];
  isExcel: boolean;
  onExcelUpload?: (items: Partial<T>[]) => void;
  onExcelExport?: () => void;
  handleUploadExcel: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleUploadClick: () => void;
  uploadInputRef: RefObject<HTMLInputElement>;
  isExcelMenuOpen: boolean;
  setIsExcelMenuOpen: Dispatch<SetStateAction<boolean>>;
  isFilterModalOpen: boolean;
  setIsFilterModalOpen: Dispatch<SetStateAction<boolean>>;
  isColumnFilter: boolean;
  isColumnActiveModalOpen: boolean;
  setIsColumnActiveModalOpen: Dispatch<SetStateAction<boolean>>;
  addButton?: ActionType<T>;
  onActionClick: (action: ActionType<T>, row: T) => void;
  t: (key: string) => string;
};

import { TablePopover } from "./TablePopover";
export const TableToolbar = <T,>({
  title, hasSelectionActions, isSelectionActive, setIsSelectionActive, selectedRows, setSelectedRows,
  isActionsActive, selectionActions, filters, isExcel, onExcelUpload, onExcelExport,
  handleUploadExcel, handleUploadClick, uploadInputRef, isExcelMenuOpen, setIsExcelMenuOpen,
  isFilterModalOpen, setIsFilterModalOpen, isColumnFilter, isColumnActiveModalOpen,
  setIsColumnActiveModalOpen, addButton, onActionClick, t,
}: TableToolbarProps<T>) => {
  const anchor = useRef<HTMLDivElement>(null);
  return <div className="ui-table-toolbar">
    <div className="ui-table-toolbar-title">
      {hasSelectionActions && <SelectionToggleButton isActive={isSelectionActive} onClick={() => {
        if (isSelectionActive) setSelectedRows([]);
        setIsSelectionActive(!isSelectionActive);
      }} />}
      {title && <H4 className="ui-table-title">{title}</H4>}
    </div>
    {hasSelectionActions && isSelectionActive && isActionsActive && selectedRows.length > 0 &&
      <TableActionButtons row={{} as T} actions={selectionActions || []} onActionClick={onActionClick} />}
    <div ref={anchor} className="ui-table-toolbar-actions">
      {!(hasSelectionActions && isSelectionActive) && <>
        <TableFilterList filters={filters} isUpper={false} />
        {(isExcel || onExcelUpload) && <>
          {onExcelUpload && <input type="file" accept=".xlsx, .xls" aria-label={t("Upload Excel")} onChange={handleUploadExcel} hidden ref={uploadInputRef} />}
          <IconButton label={t("Excel")} icon={<FaFileExcel />} active={isExcelMenuOpen} onClick={() => {
            setIsExcelMenuOpen(value => !value); setIsColumnActiveModalOpen(false); setIsFilterModalOpen(false);
          }} />
          {isExcelMenuOpen && <TablePopover anchor={anchor} label={t("Excel")} onClose={() => setIsExcelMenuOpen(false)}>
            {onExcelExport && <button type="button" className="ui-table-menu-item" onClick={() => { onExcelExport(); setIsExcelMenuOpen(false); }}><FaFileExcel className="ui-control-icon" aria-hidden="true" />{t("Download Excel")}</button>}
            {onExcelUpload && <button type="button" className="ui-table-menu-item" onClick={() => { handleUploadClick(); setIsExcelMenuOpen(false); }}><FaFileUpload className="ui-control-icon" aria-hidden="true" />{t("Upload Excel")}</button>}
          </TablePopover>}
        </>}
        {filters?.some(filter => filter.isUpperSide && !filter.isDisabled) && <>
          <IconButton label={t("Filters")} icon={<RiFilter3Line />} active={isFilterModalOpen} className="sm:hidden" onClick={() => {
            setIsFilterModalOpen(value => !value); setIsExcelMenuOpen(false); setIsColumnActiveModalOpen(false);
          }} />
          {isFilterModalOpen && <TablePopover anchor={anchor} label={t("Filters")} onClose={() => setIsFilterModalOpen(false)}>
            {filters.filter(filter => filter.isUpperSide && !filter.isDisabled).map((filter, index) => <div key={index} className="ui-table-filter-item">
              {filter.label && <span className="ui-form-label">{filter.label}</span>}{filter.node}
            </div>)}
          </TablePopover>}
        </>}
        {isColumnFilter && <>
          <IconButton label={t("Filter Columns")} icon={<PiFadersHorizontal />} active={isColumnActiveModalOpen} onClick={() => {
            setIsColumnActiveModalOpen(value => !value); setIsExcelMenuOpen(false); setIsFilterModalOpen(false);
          }} />
          {isColumnActiveModalOpen && title && <TablePopover anchor={anchor} label={t("Filter Columns")} onClose={() => setIsColumnActiveModalOpen(false)}><ColumnActiveModal title={title} /></TablePopover>}
        </>}
        {addButton && !addButton.isDisabled && <GenericButton size="sm" className={`ui-button-primary ${addButton.className || ""}`} onClick={() => onActionClick(addButton, {} as T)}>{addButton.name}</GenericButton>}
      </>}
    </div>
  </div>;
};
