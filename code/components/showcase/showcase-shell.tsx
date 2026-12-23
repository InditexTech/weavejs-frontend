// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { useSidebarColumns } from "@/store/sidebar";
import { ShowcaseLeftSidebar } from "./showcase.left-sidebar";

type ShowcaseShellProps = {
  /** Classes of the area of the page. */
  contentClassName?: string;
  children: React.ReactNode;
};

/** The sidebar, its columns and the area of the page next to it. */
export function ShowcaseShell({
  contentClassName,
  children,
}: Readonly<ShowcaseShellProps>) {
  const sidebarColumns = useSidebarColumns();

  return (
    <div className="flex h-dvh w-full flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:border focus:border-black focus:bg-white focus:px-3 focus:py-2 focus:font-inter focus:text-sm"
      >
        Skip to content
      </a>
      <div
        className={`relative grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] ${sidebarColumns}`}
      >
        <ShowcaseLeftSidebar />
        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            "relative flex min-h-0 min-w-0 flex-1 flex-col outline-none",
            contentClassName,
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
