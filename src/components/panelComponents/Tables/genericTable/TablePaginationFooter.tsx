import { Dispatch, SetStateAction, useId } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { RowPerPageEnum } from "../../../../types";
import { Caption } from "../../Typography";
type TablePaginationFooterProps = {
  rowsPerPage: number; setRowsPerPage: (value: number) => void; rowsPerPageOptions?: number[];
  usedTotalRows: number; usedTotalPages: number; currentPage: number; setCurrentPage: (page: number) => void;
  setExpandedRows: Dispatch<SetStateAction<{ [key: string]: boolean }>>; isPagination: boolean; t: (key: string) => string;
};
export const TablePaginationFooter = ({ rowsPerPage, setRowsPerPage, rowsPerPageOptions, usedTotalRows, usedTotalPages, currentPage, setCurrentPage, setExpandedRows, isPagination, t }: TablePaginationFooterProps) => {
  const sizeId = useId();
  const all = rowsPerPage === RowPerPageEnum.ALL;
  const move = (page: number) => { setCurrentPage(page); setExpandedRows({}); };
  return <div className="ui-table-footer">
    <div className="ui-table-page-size">
      <label htmlFor={sizeId}>{t("Rows per page")}:</label>
      <select id={sizeId} value={rowsPerPage} onChange={event => {
        const value = Number(event.target.value);
        setRowsPerPage(value);
        const pages = value === RowPerPageEnum.ALL ? 1 : Math.max(1, Math.ceil(usedTotalRows / value));
        if (currentPage > pages) move(pages);
      }}>
        {rowsPerPageOptions?.map(option => <option key={option} value={option}>{option}</option>)}
        <option value={RowPerPageEnum.ALL}>{t("ALL")}</option>
      </select>
    </div>
    {isPagination && <nav className="ui-table-pagination" aria-label={t("Table pagination")}>
      <Caption aria-live="polite">{all ? Math.min(1, usedTotalRows) : Math.min((currentPage - 1) * rowsPerPage + 1, usedTotalRows)}–{all ? usedTotalRows : Math.min(currentPage * rowsPerPage, usedTotalRows)} {t("of")} {usedTotalRows}</Caption>
      <button type="button" className="ui-pagination-button" aria-label={t("Previous page")} disabled={currentPage <= 1} onClick={() => move(currentPage - 1)}><FiChevronLeft aria-hidden="true" /></button>
      <button type="button" className="ui-pagination-button" aria-label={t("Next page")} disabled={all || currentPage >= Math.max(1, usedTotalPages)} onClick={() => move(currentPage + 1)}><FiChevronRight aria-hidden="true" /></button>
    </nav>}
  </div>;
};
