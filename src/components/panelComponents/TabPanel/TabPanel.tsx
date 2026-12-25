import React, {
  startTransition,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useGeneralContext } from "../../../context/General.context";
import "../../../index.css";
import { Tab } from "../shared/types";

// active tab is required to be outside so that when the item added into the tab and tabpanel is rerendered, the active tab will not be reset.
type Props = {
  tabs: Tab[];
  activeTab: number;
  setActiveTab: (tab: number) => void;
  additionalClickAction?: () => void;
  additionalOpenAction?: () => void;
  topClassName?: string;
  filters?: React.ReactNode[];
  isLanguageChange?: boolean;
};

const TabPanel: React.FC<Props> = ({
  additionalClickAction,
  tabs,
  activeTab,
  setActiveTab,
  topClassName,
  filters,
  isLanguageChange = true,
}) => {
  const { t } = useTranslation();
  const adjustedTabs = useMemo(
    () =>
      tabs
        .filter((item) => !item.isDisabled)
        .map((tab, index) => {
          return {
            ...tab,
            adjustedNumber: index,
          };
        }),
    [tabs],
  );
  const activeAdjustedTab = useMemo(
    () => adjustedTabs.find((tab) => tab.adjustedNumber === activeTab),
    [activeTab, adjustedTabs],
  );

  const [indicatorStyle, setIndicatorStyle] = useState<{
    width: number;
    left: number;
  }>({ width: 0, left: 0 });
  const [showLeftButton, setShowLeftButton] = useState(false);
  const [showRightButton, setShowRightButton] = useState(false);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasPositionedActiveTabRef = useRef(false);
  const { i18n } = useTranslation();
  const { resetGeneralContext } = useGeneralContext();

  const checkScrollButtons = () => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      setShowLeftButton(scrollLeft > 10);
      setShowRightButton(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scrollToDirection = (direction: "left" | "right") => {
    if (containerRef.current) {
      const scrollAmount = 200;
      containerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };
  useLayoutEffect(() => {
    if (tabsRef.current[activeTab] && containerRef.current) {
      const activeTabElement = tabsRef.current[activeTab];
      if (activeTabElement) {
        const { offsetLeft, offsetWidth } = activeTabElement;
        setIndicatorStyle({ width: offsetWidth, left: offsetLeft });
        const leftScrollPosition =
          activeTabElement.offsetLeft +
          activeTabElement.offsetWidth / 2 -
          containerRef.current.offsetWidth / 2;
        containerRef.current.scroll({
          left: leftScrollPosition,
          behavior: hasPositionedActiveTabRef.current ? "smooth" : "auto",
        });
        hasPositionedActiveTabRef.current = true;
      }
    }

    if (activeTab > adjustedTabs.length - 1) {
      setActiveTab(
        adjustedTabs.find((tab) => tab.number === activeTab)?.adjustedNumber ||
          0,
      );
    }
  }, [activeTab, adjustedTabs, i18n.language, setActiveTab]);

  useEffect(() => {
    checkScrollButtons();
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", checkScrollButtons);
      window.addEventListener("resize", checkScrollButtons);
      return () => {
        container.removeEventListener("scroll", checkScrollButtons);
        window.removeEventListener("resize", checkScrollButtons);
      };
    }
  }, [tabs.length]);

  const handleTabChange = (tab: Tab) => {
    additionalClickAction && additionalClickAction();
    setActiveTab(tab?.adjustedNumber ?? tab.number);
    startTransition(() => {
      resetGeneralContext();
      activeAdjustedTab?.onCloseAction?.();
      tab?.onOpenAction?.();
    });
  };

  return (
    <div
      className={"flex h-max w-full flex-col"}
    >
      <div className="relative flex flex-row border-b border-[var(--ui-page-border,#e5e5e5)]">
        {/* Sol scroll butonu */}
        {showLeftButton && (
          <button
            onClick={() => scrollToDirection("left")}
            className="absolute left-0 top-0 bottom-0 z-20 w-12 bg-gradient-to-r from-white/85 via-white/70 to-transparent backdrop-blur-[2px] flex items-center justify-start hover:from-gray-50/85 transition-all duration-300 group"
            aria-label="Scroll left"
          >
            <div className="ml-1 p-1.5 rounded-full hover:bg-gray-200/40 transition-colors shadow-sm">
              <FiChevronLeft className="text-neutral-600 text-lg group-hover:text-gray-900 transition-colors" />
            </div>
          </button>
        )}

        <div
          ref={containerRef}
          className={`flex flex-row relative overflow-x-auto scroll-smooth scrollbar-hide gap-1`}
          role="tablist"
        >
          {adjustedTabs
            .filter((tab) => !tab.isDisabled)
            .map((tab, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.adjustedNumber}
                ref={(el) => (tabsRef.current[index] = el)}
                className={`flex h-10 shrink-0 flex-row items-center gap-2 rounded-t-md px-3 transition-colors focus-visible:outline-offset-[-2px] ${
                  activeTab === tab.adjustedNumber
                    ? "text-[var(--ui-page-text,#171717)]"
                    : "text-[var(--ui-page-muted,#737373)] hover:text-[var(--ui-page-text,#171717)]"
                }`}
                onClick={() => handleTabChange(tab)}
              >
                {tab.icon}
                <span className="w-max text-sm font-medium">
                  {isLanguageChange ? t(tab.label) : tab.label}
                </span>
              </button>
            ))}
          <div
            className="absolute bottom-0 h-0.5 bg-[var(--ui-page-accent,#171717)] transition-all duration-200"
            style={{
              width: `${indicatorStyle.width}px`,
              transform: `translateX(${indicatorStyle.left}px)`,
            }}
          />
        </div>

        {/* Sağ scroll butonu */}
        {showRightButton && (
          <button
            onClick={() => scrollToDirection("right")}
            className="absolute right-0 top-0 bottom-0 z-20 w-12 bg-gradient-to-l from-white/85 via-white/70 to-transparent backdrop-blur-[2px] flex items-center justify-end hover:from-gray-50/85 transition-all duration-300 group"
            aria-label="Scroll right"
          >
            <div className="mr-1 p-1.5 rounded-full hover:bg-gray-200/40 transition-colors shadow-sm">
              <FiChevronRight className="text-neutral-600 text-lg group-hover:text-gray-900 transition-colors" />
            </div>
          </button>
        )}

        {/* Filter'lar sağda */}
        {filters && filters.length > 0 && (
          <div className="ml-auto flex items-center gap-4 pr-4">
            {filters.map((filter, idx) => (
              <div key={idx}>{filter}</div>
            ))}
          </div>
        )}
      </div>
      {activeAdjustedTab?.content && !activeAdjustedTab?.isDisabled && (
        <div role="tabpanel" className={topClassName ? "pt-3" : "pt-5"}>
          {activeAdjustedTab.content}
        </div>
      )}
    </div>
  );
};

export default TabPanel;
