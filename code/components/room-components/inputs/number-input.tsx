// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { NumericFormat, NumericFormatProps } from "react-number-format";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface NumberInputProps extends Omit<
  NumericFormatProps,
  "value" | "onValueChange"
> {
  label?: string;
  stepper?: number;
  thousandSeparator?: string;
  placeholder?: string;
  defaultValue?: number;
  min?: number;
  max?: number;
  value?: number; // Controlled value
  suffix?: string;
  prefix?: string;
  onValueChange?: (value: number | undefined) => void;
  fixedDecimalScale?: boolean;
  decimalScale?: number;
  tone?: "light" | "dark";
}

const INPUT_CLASS =
  "h-full flex-1 min-w-0 px-2 py-0 rounded-none !border-0 !ring-0 !text-xs font-normal tabular-nums text-right bg-transparent shadow-none focus:outline-none";

const TONES = {
  light: {
    box: "bg-[#f5f5f5] hover:border-[#e0e0e0] focus-within:bg-white",
    label: "text-[#8c8c8c]",
    input: "text-[#1a1a1a]",
  },
  dark: {
    box: "bg-white/10 hover:border-white/25 focus-within:bg-white/5",
    label: "text-white/50",
    input: "text-white",
  },
} as const;

export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      label,
      thousandSeparator,
      placeholder,
      defaultValue,
      min = -Infinity,
      max = Infinity,
      onValueChange,
      fixedDecimalScale = false,
      decimalScale = 0,
      value,
      tone = "light",
      ...props
    },
    ref,
  ) => {
    const t = TONES[tone];
    const editingRef = React.useRef<HTMLInputElement>(null);
    const [editing, setEditing] = React.useState<boolean>(false);
    const [editedValue, setEditedValue] = React.useState<number | undefined>(
      defaultValue,
    );

    const handleChange = React.useCallback(
      (values: { value: string; floatValue: number | undefined }) => {
        const newValue =
          values.floatValue === undefined ? undefined : values.floatValue;

        setEditedValue(newValue);
      },
      [],
    );

    const handleBlur = React.useCallback(() => {
      onValueChange?.(editedValue);

      if (editedValue !== undefined) {
        if (editedValue < min) {
          if (onValueChange) {
            onValueChange(min);
          }
          const input = (ref as React.RefObject<HTMLInputElement> | null)
            ?.current;
          if (input) input.value = String(min);
        } else if (editedValue > max) {
          if (onValueChange) {
            onValueChange(max);
          }
          const input = (ref as React.RefObject<HTMLInputElement> | null)
            ?.current;
          if (input) input.value = String(max);
        }
      }
    }, [editedValue, onValueChange, min, max, ref]);

    React.useEffect(() => {
      if (editingRef.current) {
        editingRef.current.focus();
        editingRef.current.select();
      }
    }, [editing]);

    return (
      <div
        className={cn(
          "w-full h-7 flex items-center rounded-none border border-transparent transition-colors",
          "focus-within:!border-[#0d99ff]",
          t.box,
          props.disabled && "opacity-50 pointer-events-none",
        )}
        title={label}
      >
        {label && (
          <div
            className={cn(
              "pl-2 shrink-0 whitespace-nowrap text-[11px] leading-none font-inter select-none",
              t.label,
            )}
          >
            {label}
          </div>
        )}
        <div className="h-full flex-1 min-w-0 flex items-center">
          {!editing && (
            <NumericFormat
              aria-label={label}
              value={value}
              onValueChange={handleChange}
              thousandSeparator={thousandSeparator}
              decimalScale={decimalScale}
              fixedDecimalScale={fixedDecimalScale}
              allowNegative={min < 0}
              valueIsNumericString
              onFocus={() => {
                setEditing(true);
                setEditedValue(value);
                window.weaveOnFieldFocus = true;
              }}
              max={max}
              min={min}
              customInput={Input}
              placeholder={placeholder}
              getInputRef={ref}
              {...props}
              className={cn(INPUT_CLASS, t.input, props.className)}
            />
          )}
          {editing && (
            <NumericFormat
              aria-label={label}
              value={editedValue}
              onValueChange={handleChange}
              thousandSeparator={thousandSeparator}
              decimalScale={decimalScale}
              fixedDecimalScale={fixedDecimalScale}
              allowNegative={min < 0}
              valueIsNumericString
              onBlurCapture={() => {
                window.weaveOnFieldFocus = false;
                setEditing(false);
                handleBlur();
              }}
              max={max}
              min={min}
              customInput={Input}
              placeholder={placeholder}
              getInputRef={editingRef}
              {...props}
              className={cn(INPUT_CLASS, t.input, props.className)}
            />
          )}
        </div>
      </div>
    );
  },
);

NumberInput.displayName = "NumberInput";
