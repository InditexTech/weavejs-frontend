// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";
import React from "react";

type ToolbarDividerProps = {
  className?: string;
  orientation?: "vertical" | "horizontal";
  compact?: boolean;
  full?: boolean;
};

export function ToolbarDivider({
  className,
  orientation = "vertical",
  compact = false,
  full = false,
}: Readonly<ToolbarDividerProps>) {
  return (
    <div
      className={cn(
        "w-full !h-full justify-center items-center flex",
        { "!w-auto !h-auto": compact },
        className,
      )}
    >
      <div
        className={cn("bg-zinc-200", {
          "!w-[1px] !h-[calc(100%-16px)] mx-2":
            orientation === "vertical" && !compact && !full,
          "!w-[1px] !h-[14px] mx-1": orientation === "vertical" && compact,
          "!w-[calc(100%-16px)] !h-[1px] my-2":
            orientation === "horizontal" && !full,
          "!w-[1px] !h-full": orientation === "vertical" && full,
          "!w-full !h-[1px]": orientation === "horizontal" && full,
        })}
      ></div>
    </div>
  );
}
