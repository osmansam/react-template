import { getStoredValue, setStoredValue } from "../utils/safeStorage";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "../components/header/Header";
import GenericTable from "../components/panelComponents/Tables/GenericTable";
import SwitchButton from "../components/panelComponents/common/SwitchButton";
import { InputTypes } from "../components/panelComponents/shared/types";
import { useGeneralContext } from "../context/General.context";
import { FormElementsState } from "../types";
import { useUserContext } from "../context/User.context";
import { canAccessAuditLogs } from "../utils/auditLogsAccess";
import {
  AuditLog,
  useAuditLogsAuthorizationConfig,
  useGetPaginatedAuditLogs,
} from "../utils/api/auditLogs";
import { useGetContainers } from "../utils/api/container";

const AUDIT_LOGS_ROWS_PER_PAGE_OPTIONS: number[] = [10, 20, 50, 100, 200, 500];

// Action types for audit logs (matching backend)
const auditActionTypes = [
  { value: "create", label: "Create", dotColor: "bg-success-500" },
  { value: "update", label: "Update", dotColor: "bg-brand-500" },
  { value: "delete", label: "Delete", dotColor: "bg-error-500" },
  { value: "bulk_create", label: "Bulk create", dotColor: "bg-success-500" },
  { value: "bulk_update", label: "Bulk update", dotColor: "bg-brand-500" },
  { value: "bulk_delete", label: "Bulk delete", dotColor: "bg-error-500" },
  { value: "login", label: "Login", dotColor: "bg-neutral-400" },
  { value: "logout", label: "Logout", dotColor: "bg-neutral-400" },
];

type CollapsibleRow = {
  collapsibleColumns: { key: string; isSortable: boolean }[];
  collapsibleRows: {
    before?: unknown;
    after?: unknown;
  }[];
  collapsibleRowKeys: {
    key: string;
    node: (row: { before?: unknown; after?: unknown }) => React.ReactNode;
  }[];
};

type AuditLogRow = AuditLog & {
  userLabel: string;
  formattedDate: string;
  createHour: string;
  collapsible: CollapsibleRow;
};

const initialFilterState: FormElementsState = {
  date: "",
  action: "",
  userEmail: "",
  schemaName: "",
  sort: "timestamp",
  asc: 1,
  search: "",
};

const AuditLogs = () => {
  const { t } = useTranslation();
  const { rowsPerPage } = useGeneralContext();
  const { user } = useUserContext();
  const auditUser = useMemo(() => user, [user]);
  const auditConfigResponse = useAuditLogsAuthorizationConfig(Boolean(auditUser));
  const auditConfig = auditConfigResponse?.data;
  const canViewAuditLogs = canAccessAuditLogs(auditConfig, auditUser);
  const rawContainers = useGetContainers(canViewAuditLogs);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter state
  const [showFilters, setShowFilters] = useState(() => {
    const stored = getStoredValue("showAuditFilters");
    return stored === "true";
  });

  const [filterFormElements, setFilterFormElements] =
    useState<FormElementsState>(initialFilterState);

  useEffect(() => {
    setStoredValue("showAuditFilters", String(showFilters));
  }, [showFilters]);

  const auditLogsPayload = useGetPaginatedAuditLogs(
    currentPage,
    rowsPerPage,
    filterFormElements,
    canViewAuditLogs,
  );

  const schemaOptions = useMemo(() => {
    if (!rawContainers) return [];
    return rawContainers.map((container) => ({
      value: container.schemaName,
      label: container.schemaName,
    }));
  }, [rawContainers]);

  const rows = useMemo(() => {
    if (!auditLogsPayload?.items) return [];
    return auditLogsPayload.items.map((log: AuditLog) => {
      const timestamp = log.timestamp ? new Date(log.timestamp) : null;

      return {
        ...log,
        userLabel: log.userDisplayName || log.userEmail || log.userId || "",
        formattedDate: timestamp ? format(timestamp, "yyyy-MM-dd") : "",
        createHour: timestamp ? format(timestamp, "HH:mm:ss") : "",
        collapsible: {
          collapsibleColumns: [
            { key: t("Before"), isSortable: false },
            { key: t("After"), isSortable: false },
          ],
          collapsibleRows:
            log.before || log.after
              ? [
                  {
                    before: log.before,
                    after: log.after,
                  },
                ]
              : [],
          collapsibleRowKeys: [
            {
              key: "before",
              node: (row: { before?: unknown; after?: unknown }) => {
                return row?.before ? (
                  <pre className="text-xs bg-neutral-50 p-2 rounded max-h-40 overflow-auto">
                    {JSON.stringify(row.before, null, 2)}
                  </pre>
                ) : (
                  <span className="text-neutral-400">-</span>
                );
              },
            },
            {
              key: "after",
              node: (row: { before?: unknown; after?: unknown }) => {
                return row?.after ? (
                  <pre className="text-xs bg-neutral-50 p-2 rounded max-h-40 overflow-auto">
                    {JSON.stringify(row.after, null, 2)}
                  </pre>
                ) : (
                  <span className="text-neutral-400">-</span>
                );
              },
            },
          ],
        },
      };
    });
  }, [auditLogsPayload, t]);

  const columns = useMemo(
    () => [
      {
        key: t("User"),
        isSortable: true,
        correspondingKey: "userLabel",
      },
      {
        key: t("Action"),
        isSortable: true,
        correspondingKey: "action",
      },
      {
        key: t("Schema"),
        isSortable: true,
        correspondingKey: "schemaName",
      },
      {
        key: t("Date"),
        isSortable: true,
        correspondingKey: "timestamp",
      },
      {
        key: t("Time"),
        isSortable: true,
        correspondingKey: "time",
      },
      {
        key: t("IP Address"),
        isSortable: false,
      },
    ],
    [t],
  );

  const rowKeys = useMemo(
    () => [
      {
        key: "userLabel",
        className: "font-medium text-neutral-700",
      },
      {
        key: "action",
        node: (row: AuditLogRow) => {
          const foundAction = auditActionTypes.find(
            (action) => action.value === row.action,
          );
          return (
            <span className="mr-auto inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-[var(--ui-table-chip-background,#f5f5f5)] px-2.5 py-0.5 text-xs font-medium text-[var(--ui-table-chip-text,#404040)]">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${foundAction?.dotColor ?? "bg-neutral-400"}`}
              />
              {foundAction?.label ?? row.action}
            </span>
          );
        },
      },
      {
        key: "schemaName",
        className: "text-neutral-600",
      },
      {
        key: "formattedDate",
        className: "min-w-32",
      },
      {
        key: "createHour",
        className: "font-mono text-neutral-600",
      },
      {
        key: "ip",
        className: "font-mono text-sm text-neutral-500",
      },
    ],
    [],
  );

  const filterPanelInputs = useMemo(
    () => [
      {
        type: InputTypes.DATE,
        formKey: "date",
        label: t("Date"),
        placeholder: t("Date"),
        required: false,
        isDatePicker: true,
        isOnClearActive: true,
      },
      {
        type: InputTypes.TEXT,
        formKey: "userDisplayName",
        label: t("User"),
        placeholder: t("User"),
        required: false,
      },
      {
        type: InputTypes.SELECT,
        formKey: "action",
        label: t("Action"),
        options: auditActionTypes.map((action) => ({
          value: action.value,
          label: action.label,
        })),
        placeholder: t("Action"),
        required: false,
      },
      {
        type: InputTypes.SELECT,
        formKey: "schemaName",
        label: t("Schema Name"),
        options: schemaOptions,
        placeholder: t("Schema Name"),
        required: false,
      },
    ],
    [t, schemaOptions],
  );

  const filters = useMemo(
    () => [
      {
        label: t("Show Filters"),
        isUpperSide: true,
        node: (
          <SwitchButton
            checked={showFilters}
            onChange={() => {
              setShowFilters(!showFilters);
            }}
          />
        ),
      },
    ],
    [t, showFilters, setShowFilters],
  );

  const filterPanel = useMemo(
    () => ({
      isFilterPanelActive: showFilters,
      inputs: filterPanelInputs,
      formElements: filterFormElements,
      setFormElements: setFilterFormElements,
      additionalFilterCleanFunction: () => {
        setFilterFormElements(initialFilterState);
      },
      closeFilters: () => setShowFilters(false),
    }),
    [showFilters, filterPanelInputs, filterFormElements],
  );

  const pagination = useMemo(() => {
    return auditLogsPayload
      ? {
          totalPages: auditLogsPayload.totalPages,
          totalRows: auditLogsPayload.totalItems,
        }
      : undefined;
  }, [auditLogsPayload]);

  const outsideSearchProps = useMemo(() => {
    return {
      t,
      filterPanelFormElements: filterFormElements,
      setFilterPanelFormElements: setFilterFormElements,
    };
  }, [t, filterFormElements]);

  const outsideSort = useMemo(
    () => ({
      filterPanelFormElements: filterFormElements,
      setFilterPanelFormElements: setFilterFormElements,
    }),
    [filterFormElements],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filterFormElements, setCurrentPage]);

  if (!auditConfig) {
    return (
      <>
        <Header pageTitle={t("Audit Logs")} />
        <div className="p-6 text-sm text-neutral-500">
          {t("Loading...")}
        </div>
      </>
    );
  }

  if (!canViewAuditLogs) {
    return (
      <>
        <Header pageTitle={t("Audit Logs")} />
        <div className="m-6 rounded-xl border border-neutral-200 bg-white p-6 text-sm text-neutral-700">
          {t("You are not authorized to view audit logs.")}
        </div>
      </>
    );
  }

  return (
    <>
      <Header pageTitle={t("Audit Logs")} />
      <div className="p-4 sm:p-6">
        <GenericTable
          rowKeys={rowKeys}
          columns={columns}
          rowsPerPageOptions={AUDIT_LOGS_ROWS_PER_PAGE_OPTIONS}
          rows={rows ?? []}
          filterPanel={filterPanel}
          outsideSearchProps={outsideSearchProps}
          filters={filters}
          isSearch={false}
          title={t("Audit Logs")}
          isActionsActive={false}
          isCollapsible={true}
          outsideSortProps={outsideSort}
          {...(pagination && { pagination })}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </>
  );
};

export default AuditLogs;
