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

/** Hover without a background: a short rule draws in under the icon. */
export const HOVER =
  "after:pointer-events-none after:absolute after:inset-x-2 after:bottom-1 after:h-[2px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-150 after:ease-[cubic-bezier(0.23,1,0.32,1)] hover:after:scale-x-100 motion-reduce:after:transition-none";

/**
 * Hover for a floating bar: a soft rounded tile that fills in under the icon,
 * and a little press. Selected is a darker tile, not an inverted one.
 */
export const SOFT =
  "rounded-[6px] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-zinc-100 active:scale-[0.94] active:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0d99ff] motion-reduce:transition-none motion-reduce:active:scale-100";

type ToolbarButtonProps = {
  /**
   * `underline`: a rule draws in, the hover of the main toolbar (the default of
   * the compact size). `soft`: a tile fills in, for floating bars. `default`: the
   * plain hover of every other button.
   */
  tone?: "default" | "underline" | "soft";
  className?: string;
  variant?: "rounded" | "squared";
  size?: "mini" | "small" | "medium" | "compact";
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
      tone: toneProp,
      variant = "rounded",
      size = "small",
      label = undefined,
      ariaLabel = undefined,
      onClick,
      disabled = false,
      active = false,
      pressed = undefined,
      tooltipSideOffset,
      tooltipSide = "right",
      tooltipAlign = "center",
    },
    forwardedRef,
  ) => {
    const tone = toneProp ?? (size === "compact" ? "underline" : "default");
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
              ["hover:bg-[#f0f0f0]"]:
                !disabled && tone === "default" && variant === "rounded",
              ["hover:text-[#666666]"]:
                !disabled && tone === "default" && variant === "squared",
              [HOVER]: !disabled && tone === "underline",
              [SOFT]: !disabled && tone === "soft",
              ["bg-zinc-200 text-black hover:bg-zinc-200"]:
                active && tone === "soft",
              ["!pointer-events-auto"]: !selectionActive,
              ["!pointer-events-none"]: selectionActive,
              ["bg-[#2e2e2e] text-white"]: active && tone !== "soft",
              ["pointer-events-none cursor-default text-black opacity-50"]:
                disabled,
              // 28px to hit, drawn at 20px
              ["h-[28px] min-w-[28px]"]: size === "small",
              // 26px to hit, drawn at 16px, for bars that stand on the canvas
              ["h-[26px] min-w-[26px] after:inset-x-1.5 after:bottom-[3px] [&>svg]:!size-[16px] [&>svg]:!p-0 [&>svg]:shrink-0"]:
                size === "mini",
              ["h-[40px]"]: size === "medium",
              ["h-[44px] min-w-[44px] [&>svg]:!size-[20px] [&>svg]:!p-0 [&>svg]:shrink-0"]:
                size === "compact",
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
              size: { mini: 16, small: 20, medium: 40, compact: 44 }[size],
            })}
        </button>
      );
    }, [
      forwardedRef,
      variant,
      tone,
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
            sideOffset={tooltipSideOffset ?? (size === "mini" ? 6 : 12)}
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
