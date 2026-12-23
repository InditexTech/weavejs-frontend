// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";

/** The text button of the properties panel. */
export const PanelAction = ({
  children,
  primary = false,
  className,
  ...props
}: Readonly<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }
>) => (
  <button
    type="button"
    {...props}
    className={cn(
      "h-7 w-full flex items-center justify-center gap-2 px-2 rounded-none border border-transparent font-inter text-xs cursor-pointer transition-colors focus-visible:outline-none focus-visible:border-[#0d99ff] disabled:cursor-default disabled:opacity-50 [&_svg]:size-[14px]",
      {
        ["bg-[#2d2d2d] text-white hover:bg-black focus-visible:ring-1 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1"]:
          primary,
        ["bg-white text-[#1a1a1a] font-medium border-[#1a1a1a] hover:bg-[#f5f5f5]"]:
          !primary,
      },
      className,
    )}
  >
    {children}
  </button>
);
