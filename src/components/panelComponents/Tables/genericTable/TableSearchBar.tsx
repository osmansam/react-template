import { FiSearch } from "react-icons/fi";
import {
  outsideSearch,
  OutsideSearchProps,
} from "../../../../utils/outsideSearch";
import { OrientationToggle } from "../../TabPanel/OrientationToggle";
import { FilterType } from "../../shared/types";
import { TableFilterList } from "./TableFilterList";

type TableSearchBarProps = {
  isSearch: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setCurrentPage: (page: number) => void;
  searchPlaceholder?: string;
  outsideSearchProps?: OutsideSearchProps;
  showOrientationToggle: boolean;
  tabOrientation: "horizontal" | "vertical";
  setTabOrientation: (orientation: "horizontal" | "vertical") => void;
  hasSelectionActions: boolean;
  isSelectionActive: boolean;
  filters?: FilterType[];
  t: (key: string) => string;
};

export const TableSearchBar = ({
  isSearch,
  searchQuery,
  setSearchQuery,
  setCurrentPage,
  searchPlaceholder,
  outsideSearchProps,
  showOrientationToggle,
  tabOrientation,
  setTabOrientation,
  hasSelectionActions,
  isSelectionActive,
  filters,
  t,
}: TableSearchBarProps) => (
  <div className="ui-table-searchbar">
    <div className="ui-table-search-controls">
      {isSearch && (
        <div className="ui-table-search">
          <FiSearch className="ui-search-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label={searchPlaceholder?.trim() || t("Search")}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={
              searchPlaceholder?.trim() ? searchPlaceholder : t("Search")
            }
            className="ui-search-input"
          />
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(""); setCurrentPage(1); }}
              className="ui-search-clear" type="button"
              aria-label={t("Clear search")}
            >
              ×
            </button>
          )}
        </div>
      )}
      {outsideSearchProps &&
        outsideSearch({
          ...outsideSearchProps,
          placeholder: searchPlaceholder,
        })}
      {showOrientationToggle && (
        <div className="hidden sm:flex items-center">
          <OrientationToggle
            orientation={tabOrientation}
            onChange={setTabOrientation}
          />
        </div>
      )}
    </div>
    {!(hasSelectionActions && isSelectionActive) && (
      <div className="ui-table-upper-filters hidden sm:flex">
        <TableFilterList filters={filters} isUpper={true} />
      </div>
    )}
  </div>
);
