import { ThemePortalScope, useUITheme } from "../../../ui-theme";
import { TextField } from "@mui/material";
import { tr } from "date-fns/locale";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { FaRegCalendar } from "react-icons/fa";
import { IoIosArrowBack, IoIosArrowForward, IoIosClose } from "react-icons/io";
import InputMask from "react-input-mask";
import { H6 } from "../Typography";
import { GenericButton } from "./GenericButton";
import { getDatePickerPopupPosition } from "../../../utils/datePickerPosition";
dayjs.extend(customParseFormat);

// Type compatibility workaround for react-input-mask and React 18
const InputMaskComponent = InputMask as unknown as React.ComponentType<{
  mask: string;
  maskChar: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus: () => void;
  disabled: boolean;
  children: (props: React.InputHTMLAttributes<HTMLInputElement>) => JSX.Element;
}>;

type DateInputProps = {
  label?: string;
  value: string | null; // expects "YYYY-MM-DD"
  onChange: (value: string | null) => void;
  onClear?: () => void;
  requiredField?: boolean;
  disabled?: boolean;
  placeholder?: string;
  isTopFlexRow?: boolean;
  isOnClearActive?: boolean;
  isReadOnly?: boolean;
  isDateInitiallyOpen?: boolean;
  isDebounce?: boolean;
  isArrowsEnabled?: boolean;
};

export default function DateInput({
  label,
  value,
  onChange,
  onClear,
  requiredField = false,
  disabled = false,
  placeholder = "MM/DD/YYYY",
  isTopFlexRow = false,
  isOnClearActive = true,
  isReadOnly = false,
  isDateInitiallyOpen = false,
  isDebounce = false,
  isArrowsEnabled = false,
}: DateInputProps) {
  const themed = useUITheme();
  const [inputText, setInputText] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [month, setMonth] = useState(new Date());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [popupPosition, setPopupPosition] = useState({ left: 0, top: 0 });
  const todayYear = String(dayjs().year());

  useEffect(() => {
    if (value) {
      // Try parsing with strict mode first, then fallback to non-strict
      let p = dayjs(value, "YYYY-MM-DD", true);
      if (!p.isValid()) {
        // Try parsing without strict mode
        p = dayjs(value, "YYYY-MM-DD");
      }
      if (!p.isValid()) {
        // Try parsing as ISO string
        p = dayjs(value);
      }

      if (p.isValid()) {
        setInputText(p.format("MM/DD/YYYY"));
        setMonth(p.toDate());
      } else {
        // If still invalid, clear the input
        setInputText("");
        setMonth(new Date());
      }
    } else {
      setInputText("");
      setMonth(new Date());
    }
  }, [value]);

  useEffect(() => {
    if (isDateInitiallyOpen) {
      setShowCalendar(true);
      inputRef.current?.focus();
    }
  }, [isDateInitiallyOpen]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        !popupRef.current?.contains(e.target as Node)
      ) {
        setShowCalendar(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const updatePopupPosition = useCallback(() => {
    const anchor = containerRef.current?.getBoundingClientRect();
    if (!anchor) return;
    setPopupPosition(
      getDatePickerPopupPosition(anchor, {
        width: window.innerWidth,
        height: window.innerHeight,
      }),
    );
  }, []);

  useEffect(() => {
    if (!showCalendar) return;
    updatePopupPosition();
    window.addEventListener("resize", updatePopupPosition);
    window.addEventListener("scroll", updatePopupPosition, true);
    return () => {
      window.removeEventListener("resize", updatePopupPosition);
      window.removeEventListener("scroll", updatePopupPosition, true);
    };
  }, [showCalendar, updatePopupPosition]);

  const commit = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    const m = digits.slice(0, 2);
    const d = digits.slice(2, 4);
    const y = digits.slice(4, 8) || todayYear;
    const str = `${m}/${d}/${y}`;
    const p = dayjs(str, "MM/DD/YYYY", true);
    if (p.isValid()) {
      onChange(p.format("YYYY-MM-DD"));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setInputText(raw);
    const doCommit = () => {
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) commit(raw);
    };
    if (isDebounce) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(doCommit, 1000);
    } else {
      doCommit();
    }
  };

  const handleSelect = (date?: Date) => {
    if (date) {
      const p = dayjs(date);
      const txt = p.format("MM/DD/YYYY");
      setInputText(txt);
      onChange(p.format("YYYY-MM-DD"));
      setMonth(date);
      setShowCalendar(false);
    }
  };

  const handleClear = () => {
    setInputText("");
    onChange(null);
    onClear?.();
    setMonth(new Date());
  };

  const selectedDate = (() => {
    const fromText = dayjs(inputText, "MM/DD/YYYY", true);
    if (fromText.isValid()) return fromText.toDate();
    if (value) {
      const fromVal = dayjs(value, "YYYY-MM-DD", true);
      if (fromVal.isValid()) return fromVal.toDate();
    }
    return undefined;
  })();

  const bumpDay = (delta: number) => {
    if (disabled || isReadOnly) return;
    const base =
      selectedDate ??
      (value ? dayjs(value, "YYYY-MM-DD", true).toDate() : new Date());
    const next = dayjs(base).add(delta, "day");
    setInputText(next.format("MM/DD/YYYY"));
    onChange(next.format("YYYY-MM-DD"));
    setMonth(next.toDate());
  };

  return (
    <div
      ref={containerRef}
      className={`flex ${
        isTopFlexRow ? "flex-row sm:flex-col" : "flex-col"
      } gap-2 w-full`}
    >
      {label && (
        <H6 className="min-w-10">
          {label}
          {requiredField && <span className={themed ? "ui-danger-text" : "text-red-400"}>*</span>}
        </H6>
      )}

      <div className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2 w-full">
          {isArrowsEnabled && (
            <GenericButton
              type="button"
              aria-label="Previous day"
              variant="ghost"
              size="sm"
              className="p-2"
              onClick={() => bumpDay(-1)}
              disabled={disabled || isReadOnly}
            >
              <IoIosArrowBack size={20} />
            </GenericButton>
          )}

          <div className="relative flex items-center gap-2 w-full">
            <InputMaskComponent
              mask="99/99/9999"
              maskChar=""
              value={inputText}
              onChange={handleChange}
              onFocus={() => setShowCalendar(true)}
              disabled={disabled}
            >
              {(maskProps: React.InputHTMLAttributes<HTMLInputElement>) => {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { size, color, ...filteredProps } = maskProps;
                return (
                  <TextField
                    {...filteredProps}
                    sx={themed ? { "& .MuiOutlinedInput-root": { background: "var(--ui-table-input-background)", color: "var(--ui-table-input-text)", borderRadius: "var(--ui-table-input-radius)", "& fieldset": { borderColor: "var(--ui-table-input-border)" }, "&.Mui-focused fieldset": { borderColor: "var(--ui-table-accent)" } }, "& input": { fontFamily: "var(--ui-type-table-cell-font-family)", fontSize: "var(--ui-type-table-cell-font-size)", padding: "var(--ui-table-control-padding)" } } : undefined}
                    fullWidth
                    placeholder={placeholder}
                    InputProps={{ readOnly: isReadOnly }}
                    inputRef={inputRef}
                  />
                );
              }}
            </InputMaskComponent>

            <FaRegCalendar
              className="absolute right-3 cursor-pointer text-gray-500"
              onClick={() => setShowCalendar((v) => !v)}
            />

            {showCalendar &&
              createPortal(
              <ThemePortalScope><div
                ref={popupRef}
                className={themed ? "ui-calendar-popover fixed z-[100000]" : "fixed z-[100000] bg-white shadow-xl rounded-md border border-neutral-200 p-2"}
                style={{ left: popupPosition.left, top: popupPosition.top }}
              >
                <DayPicker
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleSelect}
                  month={month}
                  onMonthChange={setMonth}
                  captionLayout="dropdown"
                  locale={tr}
                />
              </div></ThemePortalScope>,
              document.body,
            )}
          </div>

          {isArrowsEnabled && (
            <GenericButton
              type="button"
              aria-label="Next day"
              variant="ghost"
              size="sm"
              className="p-2"
              onClick={() => bumpDay(1)}
              disabled={disabled || isReadOnly}
            >
              <IoIosArrowForward size={20} />
            </GenericButton>
          )}
        </div>

        {isOnClearActive && inputText && (
          <GenericButton
            onClick={handleClear}
            variant="icon"
            className="w-8 h-8 text-gray-500 hover:text-red-700"
          >
            <IoIosClose />
          </GenericButton>
        )}
      </div>
    </div>
  );
}
