// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { NumberInput } from "./number-input";
import { cn } from "@/lib/utils";

type InputNumberProps = {
  label?: string;
  className?: string;
  disabled?: boolean;
  value?: number;
  placeholder?: string;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  tone?: "light" | "dark";
};

export const InputNumber = ({
  label,
  value,
  placeholder,
  onChange,
  className,
  disabled = false,
  min = -Infinity,
  max = Infinity,
  suffix,
  tone,
}: Readonly<InputNumberProps>) => {
  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        const input = e.target as HTMLInputElement;
        input.blur();
      }
    },
    [],
  );

  const handleOnValueChange = React.useCallback(
    (numberValue: number | undefined) => {
      onChange?.(numberValue ?? 0);
    },
    [onChange],
  );

  return (
    <NumberInput
      label={label}
      disabled={disabled}
      min={min}
      max={max}
      suffix={suffix}
      tone={tone}
      decimalScale={2}
      className={cn(className)}
      placeholder={placeholder}
      value={value === undefined ? undefined : Number(value)}
      onClick={(e) => e.stopPropagation()}
      onValueChange={handleOnValueChange}
      onKeyDown={handleKeyDown}
    />
  );
};
