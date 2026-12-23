// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { ToolbarButton } from "./toolbar/toolbar-button";

type HeaderActionProps = React.ComponentProps<typeof ToolbarButton>;

/**
 * What the header of a panel can do, always the same button: a 28px square with a
 * 16px icon, grey under the pointer and while it is on, with a tooltip that names it.
 */
export const HeaderAction = React.forwardRef<
  HTMLButtonElement,
  HeaderActionProps
>(({ className, pressed, ...props }, ref) => (
  <ToolbarButton
    ref={ref}
    variant="squared"
    size="small"
    tooltipSide="bottom"
    tooltipAlign="end"
    tooltipSideOffset={6}
    pressed={pressed}
    className={cn(
      "size-[28px] min-w-0 shrink-0 cursor-pointer rounded-none transition-colors duration-100 motion-reduce:transition-none",
      "hover:!bg-[#f2f2f2] hover:!text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]",
      "[&_svg]:!size-[16px] [&_svg]:stroke-[1.25]",
      { ["!bg-[#e5e5e5] text-black"]: pressed },
      className,
    )}
    {...props}
  />
));

HeaderAction.displayName = "HeaderAction";
