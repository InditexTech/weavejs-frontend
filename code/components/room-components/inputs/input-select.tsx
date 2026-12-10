// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import React from "react";

// the same field as the selects of the export: a grey fill with its label inside
const FIELD =
  "w-full h-7 flex items-center rounded-none bg-[#f5f5f5] border border-transparent transition-colors hover:border-[#e0e0e0] focus-within:!border-[#0d99ff] focus-within:bg-white has-[:disabled]:opacity-50 has-[:disabled]:pointer-events-none";
const LABEL =
  "pl-2 shrink-0 whitespace-nowrap text-[11px] leading-none font-inter text-[#8c8c8c] select-none";

function InputSelect({
  hideSearch = false,
  label,
  options,
  value,
  onChange,
  disabled,
  keepEditorFocus = false,
}: {
  hideSearch?: boolean;
  label?: string;
  options: {
    value: string;
    label: string;
    icon?: React.ReactNode;
    /** Draws the label in this font, as a font picker does. */
    fontFamily?: string;
  }[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Opening and using it leaves a text being edited focused and in edit mode. */
  keepEditorFocus?: boolean;
}) {
  const [selectedOption, setSelectedOption] = useState<string>(value);
  const [open, setOpen] = useState(false);
  const lastSelectedOption = useRef<string>(value);

  useEffect(() => {
    // A value that comes from the props is not a choice of the user.
    lastSelectedOption.current = value;
    setSelectedOption(value);
  }, [value]);

  useEffect(() => {
    if (onChange && selectedOption !== lastSelectedOption.current) {
      lastSelectedOption.current = selectedOption;
      onChange(selectedOption);
    }
  }, [selectedOption, onChange]);

  const selected = options.find((option) => option.value === selectedOption);

  return (
    <Popover
      open={open}
      onOpenChange={(value) => {
        if (!disabled) {
          setOpen(value);
        }
      }}
    >
      <PopoverAnchor asChild>
        <div
          className={cn(FIELD, open && "!border-[#0d99ff] bg-white")}
          title={label}
        >
          {label && <span className={LABEL}>{label}</span>}
          <PopoverTrigger asChild>
            <button
              type="button"
              role="combobox"
              aria-label={label}
              aria-expanded={open}
              disabled={disabled}
              onMouseDown={
                keepEditorFocus ? (event) => event.preventDefault() : undefined
              }
              className="h-full flex-1 min-w-0 px-2 flex items-center justify-end gap-1 bg-transparent font-inter text-xs font-normal text-[#1a1a1a] text-right outline-none cursor-pointer disabled:cursor-default"
            >
              <span className="flex min-w-0 flex-1 items-center justify-end gap-2">
                {selected?.icon}
                <span
                  className="truncate"
                  style={{ fontFamily: selected?.fontFamily }}
                >
                  {selected?.label ?? "-"}
                </span>
              </span>
              {!disabled && (
                <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
              )}
            </button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        {...(keepEditorFocus ? { "data-weave-text-edit-keep": "" } : undefined)}
        onOpenAutoFocus={
          keepEditorFocus ? (event) => event.preventDefault() : undefined
        }
        onCloseAutoFocus={
          keepEditorFocus ? (event) => event.preventDefault() : undefined
        }
        className="w-[var(--radix-popover-anchor-width)] min-w-[160px] rounded-none border-0 bg-[#1e1e1e] p-2 text-white shadow-surface"
      >
        <Command
          className={cn(
            "!bg-transparent !text-white rounded-none",
            // the search: a compact row with a faint divider, a smaller icon
            "[&_[data-slot=command-input-wrapper]]:-mx-2 [&_[data-slot=command-input-wrapper]]:mb-2 [&_[data-slot=command-input-wrapper]]:h-8 [&_[data-slot=command-input-wrapper]]:border-white/10 [&_[data-slot=command-input-wrapper]]:px-4 [&_[data-slot=command-input-wrapper]_svg]:size-3.5",
          )}
        >
          {!hideSearch && (
            <CommandInput
              className="!h-8 !py-0 !text-xs text-white placeholder:text-white/60 font-normal bg-transparent shadow-none"
              onFocus={() => {
                window.weaveOnFieldFocus = true;
              }}
              onBlurCapture={() => {
                window.weaveOnFieldFocus = false;
              }}
              placeholder="Search..."
            />
          )}
          <CommandList className="p-0">
            <CommandEmpty className="py-4">
              <span className="text-xs text-white/50">Nothing found.</span>
            </CommandEmpty>
            <CommandGroup className="!p-0">
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  // what the search matches on: the name that is shown and the value
                  value={`${option.label} ${option.value}`}
                  onSelect={() => {
                    setSelectedOption(option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "min-h-[28px] rounded-none border-b border-white/5 px-2 py-1 text-xs text-white last:border-b-0 transition-colors [&_svg]:!text-current data-[selected=true]:bg-[#0d99ff] data-[selected=true]:text-white",
                    selectedOption === option.value && "bg-white/15",
                  )}
                >
                  {option.icon}
                  <span
                    className={cn(
                      "truncate font-normal",
                      option.fontFamily && "text-sm",
                      selectedOption === option.value && "font-medium",
                    )}
                    style={{ fontFamily: option.fontFamily }}
                  >
                    {option.label}
                  </span>
                  {selectedOption === option.value && (
                    <Check className="ml-auto h-4 w-4 !text-current" />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default InputSelect;
