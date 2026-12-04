// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ColorPickerInput } from "./color-picker";

type InputColorProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export const InputColor = ({
  label,
  value,
  onChange,
  disabled,
}: Readonly<InputColorProps>) => {
  const editingRef = React.useRef<HTMLInputElement>(null);
  const [enterPressed, setEnterPressed] = React.useState<boolean>(false);
  const [editing, setEditing] = React.useState<boolean>(false);
  const [editedValue, setEditedValue] = React.useState<string>(value);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        const input = e.target as HTMLInputElement;
        input.blur();
        setEnterPressed(true);
      }
    },
    [],
  );

  const handleOnChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setEditedValue(e.target.value === "" ? "#ffffff" : e.target.value);
    },
    [],
  );

  React.useEffect(() => {
    if (editingRef.current) {
      editingRef.current.focus();
      editingRef.current.select();
    }
  }, [editing]);

  return (
    <div
      className="w-full h-7 flex items-center rounded-none bg-[#f5f5f5] border border-transparent transition-colors hover:border-[#e0e0e0] focus-within:!border-[#0d99ff] focus-within:bg-white aria-disabled:opacity-50 aria-disabled:pointer-events-none"
      aria-disabled={disabled || undefined}
      title={label}
    >
      <div className="w-full h-full flex items-center relative">
        <Popover>
          <PopoverTrigger asChild>
            <div
              aria-label="Pick color"
              role="button"
              className="cursor-pointer shrink-0 w-4 h-4 mx-2 border border-black/15"
              style={{ background: value }}
            />
          </PopoverTrigger>
          <PopoverContent
            align="start"
            side="bottom"
            alignOffset={0}
            sideOffset={4}
            className="w-[256px] rounded-none border-0 bg-[#1e1e1e] p-2 font-inter text-white shadow-[0_5px_17px_rgba(0,0,0,0.3),0_2px_7px_rgba(0,0,0,0.15)]"
          >
            <ColorPickerInput
              value={value}
              onChange={(color) => {
                onChange(color as string);
              }}
            />
          </PopoverContent>
        </Popover>
        {label && (
          <span className="shrink-0 max-w-[50%] truncate pr-2 text-[12px] font-normal text-[#757575] select-none">
            {label}
          </span>
        )}
        {!editing && (
          <Input
            type="text"
            className="h-full flex-1 min-w-0 px-0 pr-2 py-0 rounded-none !border-0 !ring-0 !text-[12px] font-normal uppercase text-[#1a1a1a] text-right bg-transparent shadow-none focus:outline-none"
            value={value ?? "#000000ff"}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              if (enterPressed) {
                onChange?.(e.target.value);
                setEnterPressed(false);
              }
            }}
            onFocus={() => {
              setEditing(true);
              setEditedValue(value ?? "#000000ff");
              window.weaveOnFieldFocus = true;
            }}
          />
        )}
        {editing && (
          <Input
            ref={editingRef}
            type="text"
            className="h-full flex-1 min-w-0 px-0 pr-2 py-0 rounded-none !border-0 !ring-0 !text-[12px] font-normal uppercase text-[#1a1a1a] text-right bg-transparent shadow-none focus:outline-none"
            value={editedValue}
            onChange={handleOnChange}
            onBlurCapture={() => {
              window.weaveOnFieldFocus = false;
              setEditing(false);
              onChange(editedValue);
            }}
            onKeyDown={handleKeyDown}
          />
        )}
      </div>
    </div>
  );
};
