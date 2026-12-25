import { useDialogFocus } from "../../../ui-theme/useDialogFocus";
import { ThemePortalScope } from "../../../ui-theme";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { IoIosClose } from "react-icons/io";
import { CheckSwitch } from "../../../common/CheckSwitch";
import { Field } from "../../../utils/api/container";
import { GenericButton } from "../FormElements/GenericButton";

const humanize = (key: string) =>
  key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());

const getFieldLabel = (field: Field): string => {
  return field.frontend?.displayName || humanize(field.name);
};

type Props = {
  isOpen: boolean;
  close: () => void;
  fields: Field[];
  onExport: (
    selectedFields: string[],
    includeSearch: boolean,
    includeFilters: boolean,
    exportScope: "all" | "currentPage" | "numberOfPages",
    pageCount?: number
  ) => void;
  schemaName: string;
  currentPage: number;
  totalPages: number;
  showPaginationScopes?: boolean;
};

export default function ExportModal({
  isOpen,
  close,
  fields,
  onExport,
  schemaName,
  currentPage,
  totalPages,
  showPaginationScopes = true,
}: Props) {
  const { t } = useTranslation();
  const exportGroup = useId();
  const panel = useRef<HTMLDivElement>(null);
  useDialogFocus(isOpen, panel, close);

  // Initialize with all fields selected using useMemo
  const defaultSelectedFields = useMemo(
    () => fields.map((f) => f.name),
    [fields]
  );

  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [includeSearch, setIncludeSearch] = useState(true);
  const [includeFilters, setIncludeFilters] = useState(true);
  const [exportScope, setExportScope] = useState<
    "all" | "currentPage" | "numberOfPages"
  >("all");
  const [pageCount, setPageCount] = useState<number>(1);

  // Reset to defaults when modal opens
  useEffect(() => {
    if (isOpen && selectedFields.length === 0) {
      setSelectedFields(defaultSelectedFields);
    }
  }, [isOpen, selectedFields.length, defaultSelectedFields]);

  const handleToggleField = (fieldName: string) => {
    setSelectedFields((prev) =>
      prev.includes(fieldName)
        ? prev.filter((f) => f !== fieldName)
        : [...prev, fieldName]
    );
  };

  const handleSelectAll = () => {
    if (selectedFields.length === fields.length) {
      setSelectedFields([]);
    } else {
      setSelectedFields(fields.map((f) => f.name));
    }
  };

  const handleExport = () => {
    onExport(
      selectedFields,
      includeSearch,
      includeFilters,
      showPaginationScopes ? exportScope : "all",
      showPaginationScopes && exportScope === "numberOfPages" ? pageCount : undefined
    );
    // Reset state when closing
    setSelectedFields(fields.map((f) => f.name));
    setIncludeSearch(true);
    setIncludeFilters(true);
    setExportScope("all");
    setPageCount(1);
    close();
  };

  if (!isOpen) return null;

  const modal = (
    <ThemePortalScope><div
      className="ui-modal-backdrop fixed inset-0 flex items-center justify-center z-[60]"
      onClick={close}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ui-modal-surface" ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t("Export")}
      >
        <div className="ui-modal-header">
          <h2 className="ui-type-h4">
            {t("Export {{name}}", { name: schemaName })}
          </h2>
          <button type="button" className="ui-filter-icon-button" onClick={close} aria-label={t("Close export")}><IoIosClose className="ui-control-icon" /></button>
        </div>

        <div className="ui-modal-body">
          <div className="flex justify-between items-center border-b border-[var(--ui-table-row-border)] pb-3">
            <h3 className="ui-type-h5">{t("Select Fields")}</h3>
            <GenericButton
              onClick={handleSelectAll}
              variant="outline"
              size="sm"
            >
              {selectedFields.length === fields.length
                ? t("Deselect All")
                : t("Select All")}
            </GenericButton>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto">
            {fields.map((field) => (
              <div
                key={field.name}
                className="ui-table-menu-item flex items-center gap-2 p-2 rounded"
              >
                <CheckSwitch
                  label={t(getFieldLabel(field))}
                  checked={selectedFields.includes(field.name)}
                  onChange={() => handleToggleField(field.name)}
                />
                <span
                  className="text-sm truncate cursor-pointer"
                  title={getFieldLabel(field)}
                  onClick={() => handleToggleField(field.name)}
                >
                  {t(getFieldLabel(field))}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 mt-2 flex flex-col gap-3">
            <h3 className="ui-type-h5">{t("Export Scope")}</h3>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                <input
                  type="radio"
                  name={exportGroup}
                  value="all"
                  checked={exportScope === "all"}
                  onChange={() => setExportScope("all")}
                  className="w-4 h-4 cursor-pointer"
                />
                <span className="text-sm">{t("All Data")}</span>
              </label>

              {showPaginationScopes && (
                <label className="ui-table-menu-item flex items-center gap-2 cursor-pointer p-2 rounded">
                  <input
                    type="radio"
                    name={exportGroup}
                    value="currentPage"
                    checked={exportScope === "currentPage"}
                    onChange={() => setExportScope("currentPage")}
                    className="w-4 h-4 cursor-pointer"
                  />
                  <span className="text-sm">
                    {t("This Page")} ({t("Page")} {currentPage})
                  </span>
                </label>
              )}

              {showPaginationScopes && (
                <label className="ui-table-menu-item flex items-center gap-2 cursor-pointer p-2 rounded">
                  <input
                    type="radio"
                    name={exportGroup}
                    value="numberOfPages"
                    checked={exportScope === "numberOfPages"}
                    onChange={() => setExportScope("numberOfPages")}
                    className="w-4 h-4 cursor-pointer"
                  />
                  <span className="text-sm">{t("Number of Pages")}</span>
                </label>
              )}

              {showPaginationScopes && exportScope === "numberOfPages" && (
                <div className="ml-6 flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={pageCount}
                    onChange={(e) =>
                      setPageCount(
                        Math.max(
                          1,
                          Math.min(totalPages, parseInt(e.target.value) || 1)
                        )
                      )
                    }
                    className="ui-form-input"
                  />
                  <span className="ui-muted">
                    {t("of")} {totalPages} {t("pages")}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-[var(--ui-table-row-border)] pt-4 mt-2 flex flex-col gap-3">
            <h3 className="ui-type-h5">{t("Options")}</h3>
            <div className="flex flex-wrap items-center gap-4">
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setIncludeSearch(!includeSearch)}
              >
                <CheckSwitch
                  label={t("Include Current Search")}
                  checked={includeSearch}
                  onChange={() => setIncludeSearch(!includeSearch)}
                />
                <span>{t("Include Current Search")}</span>
              </div>
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setIncludeFilters(!includeFilters)}
              >
                <CheckSwitch
                  label={t("Include Active Filters")}
                  checked={includeFilters}
                  onChange={() => setIncludeFilters(!includeFilters)}
                />
                <span>{t("Include Active Filters")}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="ui-modal-footer">
          <GenericButton
            onClick={close}
            variant="outline"
          >
            {t("Cancel")}
          </GenericButton>
          <GenericButton
            onClick={handleExport}
            variant="primary"
            disabled={selectedFields.length === 0}
          >
            {t("Export")}
          </GenericButton>
        </div>
      </div>
    </div></ThemePortalScope>
  );

  return typeof document === "undefined"
    ? modal
    : createPortal(modal, document.body);
}
