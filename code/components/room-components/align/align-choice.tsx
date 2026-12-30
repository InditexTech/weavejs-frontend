// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Option = { value: string; label: string; disabled?: string };

/** A row of choices of which one is on. A disabled one says why. */
export function AlignChoice({
  label,
  value,
  options,
  onChange,
}: Readonly<{
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}>) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-inter text-[11px] text-[#757575]">{label}</span>
      <ToggleGroup
        type="single"
        size="sm"
        aria-label={label}
        className="w-full rounded-none bg-[#f5f5f5]"
        value={value}
        onValueChange={(next) => next && onChange(next)}
      >
        {options.map((option) => (
          <span
            key={option.value}
            title={option.disabled ?? option.label}
            className="flex min-w-0 flex-1"
          >
            <ToggleGroupItem
              value={option.value}
              disabled={!!option.disabled}
              className="h-7 min-w-0 flex-1 cursor-pointer !rounded-none px-1 font-inter text-[11px] font-normal text-[#595959] hover:bg-[#ebebeb] hover:text-black data-[state=on]:bg-[#1a1a1a] data-[state=on]:text-white"
            >
              <span className="truncate">{option.label}</span>
            </ToggleGroupItem>
          </span>
        ))}
      </ToggleGroup>
    </div>
  );
}
