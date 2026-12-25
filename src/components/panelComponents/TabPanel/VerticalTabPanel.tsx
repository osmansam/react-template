import React, { startTransition, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdOutlineMenu } from "react-icons/md";
import { useGeneralContext } from "../../../context/General.context";
import "../../../index.css";
import { GenericButton } from "../FormElements/GenericButton";
import { P1 } from "../Typography";
import { Tab } from "../shared/types";

type Props = {
  tabs: Tab[];
  activeTab: number;
  setActiveTab: (tab: number) => void;
  additionalClickAction?: () => void;
  additionalOpenAction?: () => void;
  sideClassName?: string; // Optional extra class for the sidebar container
  filters?: React.ReactNode[];
  isLanguageChange?: boolean;
};

const VerticalTabPanelResponsive: React.FC<Props> = ({
  additionalClickAction,
  tabs,
  activeTab,
  setActiveTab,
  sideClassName,
  filters,
}) => {
  const { t } = useTranslation();
  const { resetGeneralContext } = useGeneralContext();
  const adjustedTabs = useMemo(
    () =>
      tabs
        .filter((tab) => !tab.isDisabled)
        .map((tab, index) => ({
          ...tab,
          adjustedNumber: index,
        })),
    [tabs],
  );
  const activeAdjustedTab = useMemo(
    () => adjustedTabs.find((tab) => tab.adjustedNumber === activeTab),
    [activeTab, adjustedTabs],
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleTabChange = (tab: Tab) => {
    additionalClickAction && additionalClickAction();
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
    setActiveTab(tab.adjustedNumber ?? tab.number);
    startTransition(() => {
      resetGeneralContext();
      activeAdjustedTab?.onCloseAction?.();
      tab.onOpenAction?.();
    });
  };

  return (
    <div className="flex w-full flex-col">
      {/* Small Screen Top Bar */}
      <div className="flex items-center border-b border-[var(--ui-page-border,#e5e5e5)] pb-2 md:hidden">
        <GenericButton onClick={() => setIsMenuOpen(true)} variant="icon">
          <MdOutlineMenu size={24} />
        </GenericButton>
        <div className="ml-4">
          <P1 className="font-medium">
            {t(activeAdjustedTab?.label || "")}
          </P1>
        </div>
      </div>

      <div className="flex flex-1 ">
        <div
          className={`sticky top-20 hidden h-fit shrink-0 flex-col gap-0.5 md:flex ${
            sideClassName ? sideClassName : "w-48"
          }`}
        >
          {adjustedTabs.map((tab, index) => (
            <button
              key={index}
              type="button"
              aria-current={activeTab === tab.adjustedNumber ? "true" : undefined}
              onClick={() => handleTabChange(tab)}
              className={`flex min-h-9 w-full flex-row items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm font-medium transition-colors ${
                activeTab === tab.adjustedNumber
                  ? "bg-[var(--ui-table-hover-background,#f5f5f5)] text-[var(--ui-page-text,#171717)]"
                  : "text-[var(--ui-page-muted,#737373)] hover:text-[var(--ui-page-text,#171717)]"
              }`}
            >
              {tab.icon}
              <span>{t(tab.label)}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 min-w-0 overflow-x-auto">
          {filters && filters.length > 0 && (
            <div className="flex flex-row pb-4 flex-wrap gap-4 items-center justify-end">
              {filters.map((filter, idx) => (
                <div key={idx}>{filter}</div>
              ))}
            </div>
          )}
          <div className="pt-4 md:pl-6 md:pt-0">
            {activeAdjustedTab?.content}
          </div>
        </div>
      </div>
      {isMenuOpen && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
          <div className="p-4 border-b flex items-center">
            <GenericButton onClick={() => setIsMenuOpen(false)} variant="icon">
              {/* Reusing the menu icon as a close button; you can swap it for a dedicated close icon if preferred */}
              <MdOutlineMenu size={24} />
            </GenericButton>
            <div className="ml-4">
              <P1 className="font-bold">
                {t(activeAdjustedTab?.label ?? "")}
              </P1>
            </div>
          </div>
          <div className="flex flex-col p-2">
            {adjustedTabs.map((tab, index) => (
              <button
              key={index}
              type="button"
              aria-current={activeTab === tab.adjustedNumber ? "true" : undefined}
              onClick={() => handleTabChange(tab)}
              className={`flex min-h-9 w-full flex-row items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm font-medium transition-colors ${
                activeTab === tab.adjustedNumber
                  ? "bg-[var(--ui-table-hover-background,#f5f5f5)] text-[var(--ui-page-text,#171717)]"
                  : "text-[var(--ui-page-muted,#737373)] hover:text-[var(--ui-page-text,#171717)]"
              }`}
            >
              {tab.icon}
              <span>{t(tab.label)}</span>
            </button>
            ))}
            {filters && filters.length > 0 && (
              <div className="p-4">
                {filters.map((filter, idx) => (
                  <div key={idx}>{filter}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VerticalTabPanelResponsive;
