// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Input } from "@/components/ui/input";

type InputTextProps = {
  label: string;
  align?: "left" | "right";
  placeholder?: string;
  value: string;
  onChange?: (value: string) => void;
  /** Shows the value, selectable and copyable, but it cannot be edited. */
  readOnly?: boolean;
};

export const InputText = ({
  label,
  align = "left",
  placeholder,
  value,
  onChange = () => {},
  readOnly = false,
}: Readonly<InputTextProps>) => {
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

      return;
    },
    [],
  );

  const handleOnChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setEditedValue(e.target.value);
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
      className={`w-full h-7 flex items-center rounded-none bg-[#f5f5f5] border border-transparent transition-colors ${readOnly ? "" : "hover:border-[#e0e0e0] focus-within:!border-[#0d99ff] focus-within:bg-white"}`}
      title={label}
    >
      {label && (
        <div className="pl-2 shrink-0 whitespace-nowrap text-[11px] leading-none font-inter text-[#8c8c8c] select-none">
          {label}
        </div>
      )}
      {readOnly && (
        <Input
          type="text"
          readOnly
          aria-label={label}
          title={value}
          className={`h-full flex-1 min-w-0 px-2 py-0 rounded-none !border-0 !ring-0 !text-xs font-normal text-[#595959] truncate ${align === "right" ? "text-right" : "text-left"} focus:outline-none bg-transparent shadow-none cursor-default`}
          value={value}
        />
      )}
      {!readOnly && !editing && (
        <Input
          type="text"
          className={`h-full flex-1 min-w-0 px-2 py-0 rounded-none !border-0 !ring-0 !text-xs font-normal text-[#1a1a1a] ${align === "right" ? "text-right" : "text-left"} placeholder:text-[#8c8c8c] focus:outline-none bg-transparent shadow-none`}
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            if (enterPressed) {
              onChange(e.target.value);
              setEnterPressed(false);
            }
          }}
          onFocus={() => {
            setEditing(true);
            setEditedValue(value);
            window.weaveOnFieldFocus = true;
          }}
        />
      )}
      {!readOnly && editing && (
        <Input
          ref={editingRef}
          type="text"
          className={`h-full flex-1 min-w-0 px-2 py-0 rounded-none !border-0 !ring-0 !text-xs font-normal text-[#1a1a1a] ${align === "right" ? "text-right" : "text-left"} placeholder:text-[#8c8c8c] focus:outline-none bg-transparent shadow-none`}
          placeholder={placeholder}
          value={editedValue}
          onChange={handleOnChange}
          onKeyDown={handleKeyDown}
          onBlurCapture={() => {
            window.weaveOnFieldFocus = false;
            setEditing(false);
            onChange(editedValue);
          }}
        />
      )}
    </div>
  );
};
