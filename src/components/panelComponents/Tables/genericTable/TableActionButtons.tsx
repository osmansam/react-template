import { ActionType } from "../../shared/types";
type TableActionButtonsProps<T> = { row: T; actions: ActionType<T>[]; onActionClick: (action: ActionType<T>, row: T) => void };
export const TableActionButtons = <T,>({ row, actions, onActionClick }: TableActionButtonsProps<T>) => (
  <div data-no-record-activate="" className="ui-table-actions">
    {actions?.map((action, index) => {
      if (action?.isHidden?.(row) || action?.node === null) return null;
      const disabled = typeof action.isDisabled === "function" ? action.isDisabled(row) : action.isDisabled;
      if (action.node) return <div key={index}>{action.node(row)}</div>;
      if (!action.icon && !action.isButton) return null;
      return <button key={index} type="button" className={`${action.isButton ? "ui-button" : "ui-row-action-button"} ${action.className || ""} ${action.buttonClassName || ""}`}
        aria-label={action.name} title={action.name} disabled={disabled} onClick={() => onActionClick(action, row)}>
        {action.icon && <span aria-hidden="true">{action.icon}</span>}{action.isButton && action.name}
      </button>;
    })}
  </div>
);
