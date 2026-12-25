import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoIosClose } from "react-icons/io";
import { ActionMeta, MultiValue, SingleValue } from "react-select";
import { useGeneralContext } from "../../../context/General.context";
import { FormElementsState, FormElementValue } from "../../../types";
import { clearDependentSelectValues } from "../../../utils/selectFilters";
import { useDependentSelectInputs } from "../../forms/useDependentSelectInputs";
import { OptionType } from "../../panelComponents/shared/types";
import DateInput from "../FormElements/DateInput";
import { GenericButton } from "../FormElements/GenericButton";
import HourInput from "../FormElements/HourInput";
import MonthYearInput from "../FormElements/MonthYearInput";
import SelectInput from "../FormElements/SelectInput";
import TextInput from "../FormElements/TextInput";
import { H4, H6 } from "../Typography";
import { InputTypes, PanelFilterType } from "../shared/types";

const numberFilterPrefixPattern = /^(gte-|gt-|lte-|lt-)/;

type NumberRangeBound = "min" | "max";

type NumberRangeValues = {
  min: string;
  max: string;
};

type NumberRangeLimits = {
  min: number;
  max: number;
};

const toNumberFilterItems = (value: FormElementValue): string[] => {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined && item !== null && item !== "")
      .map(String);
  }

  if (value === undefined || value === null || value === "") return [];

  return [String(value)];
};

const getNumberRangeValues = (value: FormElementValue): NumberRangeValues => {
  return toNumberFilterItems(value).reduce<NumberRangeValues>(
    (range, item) => {
      const rawValue = item.replace(numberFilterPrefixPattern, "");

      if (item.startsWith("lte-") || item.startsWith("lt-")) {
        return { ...range, max: rawValue };
      }

      return { ...range, min: rawValue };
    },
    { min: "", max: "" },
  );
};

const buildNumberRangeFilterValue = (
  currentValue: FormElementValue,
  bound: NumberRangeBound,
  nextRawValue: FormElementValue,
): FormElementValue => {
  const currentRange = getNumberRangeValues(currentValue);
  const nextRange = {
    ...currentRange,
    [bound]:
      nextRawValue === undefined || nextRawValue === null
        ? ""
        : String(nextRawValue).trim(),
  };

  const nextValues = [
    nextRange.min !== "" ? `gte-${nextRange.min}` : "",
    nextRange.max !== "" ? `lte-${nextRange.max}` : "",
  ].filter(Boolean);

  return nextValues.length > 0 ? nextValues : "";
};

const toFiniteNumber = (value: string, fallback: number): number => {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const FilterPanel = ({
  inputs,
  formElements,
  setFormElements,
  closeFilters,
  isApplyButtonActive = false,
  isCloseButtonActive = true,
  isFilterPanelCoverTable = false,
  additionalFilterCleanFunction,
}: PanelFilterType) => {
  const { t } = useTranslation();
  const { setCurrentPage } = useGeneralContext();
  const [tempFormElements, setTempFormElements] =
    useState<FormElementsState>(formElements);
  const resolvedInputs = useDependentSelectInputs(inputs, tempFormElements, {
    defaultSlotPrefix: "filterOptions",
  });

  // Sync tempFormElements with formElements when not in apply button mode
  useEffect(() => {
    if (!isApplyButtonActive) {
      setTempFormElements(formElements);
    }
  }, [formElements, isApplyButtonActive]);
  const applyFilters = () => {
    setFormElements(tempFormElements);
    setCurrentPage(1); // Reset to the first page after applying filters
  };
  const handleClearAllFilters = () => {
    const clearedFormElements: FormElementsState = {};
    resolvedInputs.forEach((input) => {
      clearedFormElements[input.formKey] = input.isMultiple ? [] : "";
    });

    setFormElements(clearedFormElements);
    setTempFormElements(clearedFormElements);
    additionalFilterCleanFunction?.();
    setCurrentPage(1);
  };
  const buttons = [
    {
      label: "Clear All Filters",
      onClick: handleClearAllFilters,
      isDisabled: false,
    },
    {
      label: "Apply",
      onClick: applyFilters,
      isDisabled: !isApplyButtonActive,
    },
  ];

  const updateNumberRangeFilter = (
    fieldKey: string,
    bound: NumberRangeBound,
    nextRawValue: FormElementValue,
  ) => {
    const setNextValue = (prev: FormElementsState) => ({
      ...prev,
      [fieldKey]: buildNumberRangeFilterValue(
        prev[fieldKey] ?? "",
        bound,
        nextRawValue,
      ),
    });

    isApplyButtonActive
      ? setTempFormElements(setNextValue)
      : setFormElements(setNextValue);

    if (!isApplyButtonActive) {
      setCurrentPage(1);
    }
  };

  const clearNumberRangeFilter = (fieldKey: string) => {
    isApplyButtonActive
      ? setTempFormElements((prev) => ({ ...prev, [fieldKey]: "" }))
      : setFormElements((prev) => ({ ...prev, [fieldKey]: "" }));

    if (!isApplyButtonActive) {
      setCurrentPage(1);
    }
  };

  const renderNumberRangeSlider = (
    fieldKey: string,
    value: FormElementValue,
    limits: NumberRangeLimits,
    isOnClearActive = true,
  ) => {
    const safeLimits =
      limits.max > limits.min
        ? limits
        : {
            min: limits.min,
            max: limits.min + 1000,
          };
    const currentRange = getNumberRangeValues(value);
    const minValue = clamp(
      toFiniteNumber(currentRange.min, safeLimits.min),
      safeLimits.min,
      safeLimits.max,
    );
    const maxValue = clamp(
      toFiniteNumber(currentRange.max, safeLimits.max),
      safeLimits.min,
      safeLimits.max,
    );
    const safeMinValue = Math.min(minValue, maxValue);
    const safeMaxValue = Math.max(minValue, maxValue);
    const rangeSize = safeLimits.max - safeLimits.min || 1;
    const leftPercent = ((safeMinValue - safeLimits.min) / rangeSize) * 100;
    const rightPercent = ((safeMaxValue - safeLimits.min) / rangeSize) * 100;

    const handleRangeChange =
      (bound: NumberRangeBound) =>
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const nextValue = Number(event.target.value);

        if (bound === "min") {
          updateNumberRangeFilter(
            fieldKey,
            "min",
            Math.min(nextValue, safeMaxValue),
          );
          return;
        }

        updateNumberRangeFilter(
          fieldKey,
          "max",
          Math.max(nextValue, safeMinValue),
        );
      };

    return (
      <div className="ui-range-group">
        <div className="ui-range-header">
          <span className="ui-range-value">
            {safeMinValue} – {safeMaxValue}
          </span>
          {isOnClearActive && (
            <button
              type="button"
              onClick={() => clearNumberRangeFilter(fieldKey)}
              className="ui-filter-icon-button"
              aria-label={t("Clear range")}
              title={t("Clear range")}
            >
              <IoIosClose className="ui-control-icon" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="ui-range">
          <div className="ui-range-track" />
          <div
            className="ui-range-fill"
            style={{
              left: `${leftPercent}%`,
              right: `${100 - rightPercent}%`,
            }}
          />
          <input
            type="range"
            min={safeLimits.min}
            max={safeLimits.max}
            step={1}
            value={safeMinValue}
            onChange={handleRangeChange("min")}
            aria-label={`${fieldKey} ${t("minimum")} `}
            className="ui-range-input"
          />
          <input
            type="range"
            min={safeLimits.min}
            max={safeLimits.max}
            step={1}
            value={safeMaxValue}
            onChange={handleRangeChange("max")}
            aria-label={`${fieldKey} ${t("maximum")} `}
            className="ui-range-input"
          />
        </div>
        <div className="ui-range-extents ui-muted">
          <span>{safeLimits.min}</span>
          <span>{safeLimits.max}</span>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`ui-filter-panel ${isFilterPanelCoverTable ? "ui-filter-panel-cover" : ""}`}
    >
      <div className="ui-filter-header">
        <H4>{t("Filters")}</H4>
        {isCloseButtonActive && (
          <button
            type="button"
            onClick={closeFilters}
            className="ui-filter-icon-button"
            aria-label={t("Close filters")}
          >
            <IoIosClose className="ui-control-icon" aria-hidden="true" />
          </button>
        )}
      </div>
      {resolvedInputs.map((input) => {
        const value = tempFormElements[input.formKey] ?? "";
        const handleChange = (key: string) => (value: FormElementValue) => {
          const changedInput = resolvedInputs.find(
            (candidate) => candidate.formKey === key,
          );
          const applyChange = (prev: FormElementsState) => {
            const next = clearDependentSelectValues(resolvedInputs, prev, {
              ...prev,
              [key]: value,
            });
            if (changedInput?.invalidateKeys) {
              changedInput.invalidateKeys.forEach((invKey) => {
                next[invKey.key] = invKey.defaultValue;
              });
            }
            return next;
          };

          if (isApplyButtonActive) {
            setTempFormElements(applyChange);
          } else {
            setFormElements(applyChange);
            setCurrentPage(1);
          }
        };

        const handleChangeForSelect =
          (key: string) =>
          (
            selectedValue: SingleValue<OptionType> | MultiValue<OptionType>,
            actionMeta: ActionMeta<OptionType>,
          ) => {
            const changedInput = resolvedInputs.find(
              (candidate) => candidate.formKey === key,
            );
            if (
              actionMeta.action === "select-option" ||
              actionMeta.action === "remove-value" ||
              actionMeta.action === "clear"
            ) {
              const nextValue = Array.isArray(selectedValue)
                ? selectedValue.map((option) => option.value)
                : selectedValue
                  ? (selectedValue as OptionType)?.value
                  : "";
              const applyChange = (prev: FormElementsState) => {
                const next = clearDependentSelectValues(resolvedInputs, prev, {
                  ...prev,
                  [key]: nextValue,
                });
                if (changedInput?.invalidateKeys) {
                  changedInput.invalidateKeys.forEach((invKey) => {
                    next[invKey.key] = invKey.defaultValue;
                  });
                }
                return next;
              };
              if (isApplyButtonActive) {
                setTempFormElements(applyChange);
              } else {
                setFormElements(applyChange);
              }
            } else if (changedInput?.invalidateKeys) {
              changedInput.invalidateKeys.forEach((invKey) => {
                isApplyButtonActive
                  ? setTempFormElements((prev) => ({
                      ...prev,
                      [invKey.key]: invKey.defaultValue,
                    }))
                  : setFormElements((prev) => ({
                      ...prev,
                      [invKey.key]: invKey.defaultValue,
                    }));
              });
            }
            if (changedInput?.additionalOnChange) {
              // Extract the actual value for additionalOnChange
              let valueForCallback: string | string[] = "";
              if (Array.isArray(selectedValue)) {
                valueForCallback = selectedValue.map((option) =>
                  String(option.value),
                );
              } else if (selectedValue && !Array.isArray(selectedValue)) {
                valueForCallback = String((selectedValue as OptionType).value);
              }
              changedInput.additionalOnChange(valueForCallback);
            }
            if (!isApplyButtonActive) {
              setCurrentPage(1);
            }
          };
        if (input.isDisabled) return null;
        return (
          <div key={input.formKey} className="ui-form-field">
            {input.type === InputTypes.NUMBER && (
              <div className="ui-form-field">
                <label className="ui-form-label">
                  {input.label}
                </label>
                {renderNumberRangeSlider(
                  input.formKey,
                  value,
                  {
                    min: input.min ?? input.minNumber ?? 0,
                    max: input.max ?? 1000,
                  },
                  input?.isOnClearActive ?? true,
                )}
              </div>
            )}
            {(input.type === InputTypes.TEXT ||
              input.type === InputTypes.TIME ||
              input.type === InputTypes.COLOR ||
              input.type === InputTypes.PASSWORD) && (
              <TextInput
                key={input.formKey}
                type={input.type}
                value={String(value)}
                label={input.label ?? ""}
                placeholder={input.placeholder ?? ""}
                onChange={handleChange(input.formKey)}
                isDatePicker={input.isDatePicker ?? false}
                isOnClearActive={input?.isOnClearActive}
                isDebounce={input?.isDebounce ?? false}
                onClear={() => handleChange(input.formKey)("")}
              />
            )}
            {input.type === InputTypes.DATE && (
              <DateInput
                key={input.formKey}
                value={String(value)}
                label={
                  input.required && input.label
                    ? input.label
                    : (input.label ?? "")
                }
                placeholder={input.placeholder ?? ""}
                onChange={(val) => handleChange(input.formKey)(val ?? "")}
                isArrowsEnabled={input.isArrowsEnabled ?? false}
                requiredField={input.required}
                isOnClearActive={input?.isOnClearActive ?? true}
                isDateInitiallyOpen={input.isDateInitiallyOpen ?? false}
                isTopFlexRow={input.isTopFlexRow ?? false}
                isDebounce={input.isDebounce ?? true}
                isReadOnly={input.isReadOnly ?? false}
              />
            )}
            {input.type === InputTypes.SELECT && !input.isDisabled && (
              <SelectInput
                key={
                  input.isMultiple
                    ? input.formKey
                    : input.formKey + tempFormElements[input.formKey]
                }
                value={
                  input.isMultiple
                    ? input.options?.filter((option) => {
                        const formValue = tempFormElements[input.formKey];
                        return (
                          Array.isArray(formValue) &&
                          (formValue as (string | number)[]).includes(
                            option.value,
                          )
                        );
                      }) || []
                    : input.options?.find(
                        (option) =>
                          option.value === tempFormElements[input.formKey],
                      ) || null
                }
                label={input.label ?? ""}
                options={input.options ?? []}
                placeholder={input.placeholder ?? ""}
                isMultiple={input.isMultiple ?? false}
                isAutoFill={input.isAutoFill ?? false}
                selectionStatus={input.selectionStatus}
                selectionMessage={input.selectionMessage}
                retrySelection={input.retrySelection}
                onChange={handleChangeForSelect(input.formKey)}
                isOnClearActive={input?.isOnClearActive ?? true}
                onClear={() => {
                  const emptyValue = input.isMultiple ? [] : "";
                  const applyClear = (prev: FormElementsState) =>
                    clearDependentSelectValues(resolvedInputs, prev, {
                      ...prev,
                      [input.formKey]: emptyValue,
                    });
                  if (isApplyButtonActive) {
                    setTempFormElements(applyClear);
                  } else {
                    setFormElements(applyClear);
                    setCurrentPage(1);
                  }
                }}
              />
            )}
            {input.type === InputTypes.MONTHYEAR && (
              <MonthYearInput
                key={input.formKey}
                value={String(value)}
                label={
                  input.required && input.label
                    ? input.label
                    : (input.label ?? "")
                }
                onChange={handleChange(input.formKey)}
                requiredField={input.required}
                isReadOnly={input.isReadOnly ?? false}
              />
            )}
            {input.type === InputTypes.TEXTAREA && (
              <div className="ui-form-field" key={input.formKey}>
                <H6>{input.label}</H6>
                <textarea
                  id={"textarea-input"}
                  value={String(value)}
                  onChange={(e) => {
                    handleChange(input.formKey)(e.target.value);
                  }}
                  placeholder={input.placeholder ?? ""}
                  className="ui-filter-textarea" aria-label={input.label ?? input.formKey}
                />
              </div>
            )}
            {input.type === InputTypes.HOUR && (
              <HourInput
                key={input.formKey}
                value={String(value)}
                label={
                  input.required && input.label
                    ? input.label
                    : (input.label ?? "")
                }
                onChange={handleChange(input.formKey)}
                requiredField={input.required}
                isReadOnly={input.isReadOnly ?? false}
              />
            )}
          </div>
        );
      })}
      <div className="ui-filter-actions">
        {buttons
          .filter((button) => !button.isDisabled)
          .map((button) => {
            return (
              <GenericButton
                key={button.label}
                variant={button.label === "Apply" ? "primary" : "outline"}
                size="sm"
                onClick={button.onClick}
              >
                {t(button.label)}
              </GenericButton>
            );
          })}
      </div>
    </div>
  );
};

export default FilterPanel;
