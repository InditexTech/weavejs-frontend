// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type SidebarTipProps = {
  label: string;
  /** Off when the name is already written next to the icon. */
  enabled?: boolean;
  children: React.ReactElement;
};

/** The name of an icon of the sidebar, in a tooltip to its right. */
export const SidebarTip = ({
  label,
  enabled = true,
  children,
}: Readonly<SidebarTipProps>) =>
  enabled ? (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side="right"
        sideOffset={12}
        className="rounded-none bg-neutral-900 px-3 py-2 font-inter text-xs font-light text-white"
        arrowClassName="bg-neutral-900 fill-neutral-900"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  ) : (
    children
  );
