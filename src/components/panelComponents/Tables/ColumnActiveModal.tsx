import { RxDragHandleDots2 } from "react-icons/rx";
import EnterpriseCheckbox from "./EnterpriseCheckbox";
import { useTableContext as useGeneralContext } from "../../../context/TableState.context";

type Props = {
  title: string;
};

const ColumnActiveModal = ({ title }: Props) => {
  const { tableColumns, setTableColumns } = useGeneralContext();
  const ActionKeys = ["Action", "Actions", "İşlemler", "İşlem", "Aksiyon"];
  //   const [componentKey, setComponentKey] = useState(0);

  return (
    <div className="ui-table-columns">
      {tableColumns[title]?.map((column, index) => {
        if (ActionKeys.includes(column.key)) return null;
        return (
          <div
            key={index}
            className={`ui-table-column-row ${
              index === tableColumns[title]?.length - 1
                ? "border-b-0"
                : "ui-table-column"
            }`}
          >
            <div className="ui-table-column-label">
              <RxDragHandleDots2 className="ui-control-icon ui-muted" aria-hidden="true" />
              <p className="ui-type-table-cell">{column.label || column.key}</p>
            </div>
            <EnterpriseCheckbox
              label={column.label || column.key}
              checked={column?.isActive ?? false}
              onChange={() => {
                setTableColumns((prev) => ({
                  ...prev,
                  [title]: prev[title].map((col, colIndex) => {
                    if (colIndex === index) {
                      return {
                        ...col,
                        isActive: !col.isActive,
                      };
                    }
                    return col;
                  }),
                }));
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

export default ColumnActiveModal;
