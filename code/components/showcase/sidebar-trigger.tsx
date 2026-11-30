// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarTip } from "./sidebar-tip";
import { SIDEBAR_ID, useSidebar } from "@/store/sidebar";

const isMac = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform);

export const sidebarLabel = (collapsed: boolean) =>
  `${collapsed ? "Expand" : "Collapse"} sidebar (${isMac() ? "⌘B" : "Ctrl+B"})`;

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

type SidebarTriggerProps = {
  className?: string;
};

/** Opens and closes the sidebar; it lives in the sidebar's own header. */
export function SidebarTrigger({ className }: Readonly<SidebarTriggerProps>) {
  const collapsed = useSidebar((s) => s.collapsed);
  const toggle = useSidebar((s) => s.toggle);

  return (
    <SidebarTip label={sidebarLabel(collapsed)}>
      <button
        type="button"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        aria-controls={SIDEBAR_ID}
        aria-keyshortcuts="Control+B Meta+B"
        onClick={toggle}
        className={cn(
          "flex size-[40px] shrink-0 cursor-pointer items-center justify-center text-neutral-600 transition-colors duration-150 hover:bg-neutral-100 hover:text-black",
          FOCUS,
          className,
        )}
      >
        <PanelLeft strokeWidth={1} className="size-5" />
      </button>
    </SidebarTip>
  );
}
