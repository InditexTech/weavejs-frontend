// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Check } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

type ToolbarMenuItemProps = {
  /** An icon of lucide, drawn at 16px. */
  icon?: React.ReactElement;
  label: string;
  /** The shortcut, drawn at the end of the row. */
  shortcut?: string;
  /** The option in use, for a menu that picks one value. */
  checked?: boolean;
  disabled?: boolean;
  onClick: () => void | Promise<void>;
};

/** A row of a menu of a toolbar: icon, text and, when it has one, its shortcut. */
export function ToolbarMenuItem({
  icon,
  label,
  shortcut,
  checked,
  disabled,
  onClick,
}: Readonly<ToolbarMenuItemProps>) {
  return (
    <DropdownMenuItem
      disabled={disabled}
      onClick={() => {
        void onClick();
      }}
      className="min-h-[30px] gap-2.5 px-2.5 text-[12px] cursor-pointer"
    >
      {icon ? (
        React.cloneElement(icon, { size: 16, strokeWidth: 1.5 })
      ) : (
        <span className="size-4 shrink-0" />
      )}
      <span className="flex-1 whitespace-nowrap">{label}</span>
      {shortcut && (
        <span className="ml-4 text-[11px] tracking-wide opacity-60">
          {shortcut}
        </span>
      )}
      {checked && <Check size={14} strokeWidth={2} className="ml-2" />}
    </DropdownMenuItem>
  );
}
