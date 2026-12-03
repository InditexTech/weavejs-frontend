// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
// import { LongPressEventType, useLongPress } from "use-long-press";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useWeave } from "@inditextech/weave-react";
import { useIsTouchDevice } from "../hooks/use-is-touch-device";

type WithChildren = { children?: React.ReactNode };

const textOf = (node: React.ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return `${node}`;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<WithChildren>(node)) {
    return textOf(node.props.children);
  }
  return "";
};

const findParagraph = (
  node: React.ReactNode,
): React.ReactElement<WithChildren> | undefined => {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findParagraph(child);
      if (found) return found;
    }
    return undefined;
  }
  if (!React.isValidElement<WithChildren>(node)) return undefined;
  if (node.type === "p") return node;
  return findParagraph(node.props.children);
};

/**
 * The name of a button for a screen reader, taken from its tooltip: the title
 * ("Zoom in"), without the shortcut that comes next to it.
 */
export function labelName(label: React.ReactNode): string | undefined {
  const paragraph = findParagraph(label);
  const name = textOf(paragraph ?? label)
    .replace(/\s+/g, " ")
    .trim();
  return name || undefined;
}

type ToolbarButtonProps = {
  className?: string;
  variant?: "rounded" | "squared";
  size?: "small" | "medium" | "compact";
  icon: React.ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onClick: (e: any) => void;
  /** Looks selected: a tool in use, a menu that is open. */
  active?: boolean;
  /** The button is a toggle and this is its state (`aria-pressed`). */
  pressed?: boolean;
  disabled?: boolean;
  label?: React.ReactNode;
  /** The name for a screen reader, when the tooltip is not a good one. */
  ariaLabel?: string;
  withTooltip?: boolean;
  tooltipSideOffset?: number;
  tooltipSide?: "top" | "bottom" | "left" | "right";
  tooltipAlign?: "start" | "center" | "end";
};

export const ToolbarButton = React.forwardRef<
  HTMLButtonElement,
  ToolbarButtonProps
>(
  (
    {
      className,
      icon,
      variant = "rounded",
      size = "small",
      label = undefined,
      ariaLabel = undefined,
      onClick,
      disabled = false,
      active = false,
      pressed = undefined,
      tooltipSideOffset = 12,
      tooltipSide = "right",
      tooltipAlign = "center",
    },
    forwardedRef,
  ) => {
    const selectionActive = useWeave((state) => state.selection.active);

    const isTouchDevice = useIsTouchDevice();

    // const bind = useLongPress(
    //   () => {
    //     alert("Long pressed!");
    //   },
    //   {
    //     detect: "pointer" as LongPressEventType,
    //   },
    // );

    const ButtonElement = React.useMemo(() => {
      return (
        <button
          ref={forwardedRef}
          aria-label={ariaLabel ?? labelName(label)}
          aria-pressed={pressed}
          className={cn(
            "!pointer-events-none relative cursor-pointer flex justify-center items-center",
            {
              ["hover:bg-[#f0f0f0]"]: variant === "rounded" && !disabled,
              ["hover:text-[#666666]"]: variant === "squared" && !disabled,
              ["!pointer-events-auto"]: !selectionActive,
              ["!pointer-events-none"]: selectionActive,
              ["bg-[#2e2e2e] text-white hover:text-[#666666]"]: active,
              ["pointer-events-none cursor-default text-black opacity-50"]:
                disabled,
              // 28px to hit, drawn at 20px
              ["h-[28px] min-w-[28px]"]: size === "small",
              ["h-[40px]"]: size === "medium",
              ["h-[44px] min-w-[44px] [&>svg]:p-3"]: size === "compact",
            },
            className,
          )}
          disabled={disabled}
          onMouseOver={(e) => e.preventDefault()}
          onClick={(e) => onClick(e)}
          // {...bind()}
        >
          {icon &&
            React.cloneElement(icon as React.ReactElement, {
              size: { small: 20, medium: 40, compact: 44 }[size],
            })}
        </button>
      );
    }, [
      forwardedRef,
      variant,
      ariaLabel,
      label,
      pressed,
      active,
      disabled,
      className,
      icon,
      onClick,
      // bind,
      size,
      selectionActive,
    ]);

    if (isTouchDevice) {
      return ButtonElement;
    }

    if (!label) {
      return ButtonElement;
    }

    if (disabled) {
      return ButtonElement;
    }

    return (
      <TooltipProvider delayDuration={300}>
        <Tooltip disableHoverableContent>
          <TooltipTrigger asChild>{ButtonElement}</TooltipTrigger>
          <TooltipContent
            side={tooltipSide}
            align={tooltipAlign}
            sideOffset={tooltipSideOffset}
            className="rounded-none"
          >
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  },
);

ToolbarButton.displayName = "ToolbarButton";
