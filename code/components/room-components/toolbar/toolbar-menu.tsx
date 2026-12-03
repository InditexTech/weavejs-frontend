// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HOVER } from "./toolbar-button";
import { useWeave } from "@inditextech/weave-react";
import { useIsTouchDevice } from "../hooks/use-is-touch-device";

type ToolbarMenuProps = {
  /** An icon of lucide, drawn at 20px. */
  icon?: React.ReactElement;
  /** What the button holds when it is not an icon, such as a percentage or an avatar. */
  text?: React.ReactNode;
  /** What the button is, for the tooltip and for a screen reader. */
  label: string;
  /** The shortcut that comes next to the label in the tooltip. */
  shortcut?: string;
  disabled?: boolean;
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
};

/**
 * A button of a toolbar that opens a menu: one place for what used to be a
 * row of buttons. It looks like the buttons next to it.
 */
export function ToolbarMenu({
  icon,
  text,
  label,
  shortcut,
  disabled = false,
  side = "top",
  align = "center",
  className,
  contentClassName,
  children,
}: Readonly<ToolbarMenuProps>) {
  const selectionActive = useWeave((state) => state.selection.active);
  const isTouchDevice = useIsTouchDevice();

  const trigger = (
    <DropdownMenuTrigger asChild disabled={disabled}>
      <button
        type="button"
        aria-label={label}
        className={cn(
          "relative flex h-[28px] min-w-[28px] cursor-pointer items-center justify-center",
          HOVER,
          "aria-expanded:after:scale-x-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-black",
          {
            ["pointer-events-none"]: selectionActive,
            ["pointer-events-none cursor-default text-black opacity-50"]:
              disabled,
          },
          className,
        )}
      >
        {icon && React.cloneElement(icon, { size: 20, strokeWidth: 1 })}
        {text}
      </button>
    </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu>
      {isTouchDevice || disabled ? (
        trigger
      ) : (
        <TooltipProvider delayDuration={300}>
          <Tooltip disableHoverableContent>
            <TooltipTrigger asChild>{trigger}</TooltipTrigger>
            <TooltipContent
              side={side === "top" ? "top" : "bottom"}
              sideOffset={14}
              className="rounded-none"
            >
              <div className="flex gap-3 justify-start items-center">
                <p>{label}</p>
                {shortcut}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      <DropdownMenuContent
        side={side}
        align={align}
        sideOffset={4}
        onCloseAutoFocus={(e) => e.preventDefault()}
        className={cn(
          "font-inter rounded-none !shadow-none !drop-shadow",
          contentClassName,
        )}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
