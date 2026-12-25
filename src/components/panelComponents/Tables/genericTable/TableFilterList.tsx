import { FilterType } from "../../shared/types";

type TableFilterListProps = {
  filters?: FilterType[];
  isUpper: boolean;
};

export const TableFilterList = ({
  filters,
  isUpper,
}: TableFilterListProps) => {
  if (!filters) return null;
  return (
    <>
      {filters.map(
        (filter, index) =>
          filter.isUpperSide === isUpper &&
          !filter.isDisabled && (
            <div key={index} className="ui-table-filter-chip">
              {filter.label && (
                <span className="whitespace-nowrap">
                  {filter.label}
                </span>
              )}
              {filter.node}
            </div>
          ),
      )}
    </>
  );
};
