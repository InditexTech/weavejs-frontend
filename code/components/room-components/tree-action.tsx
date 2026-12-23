// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";

type TreeActionProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> & {
  label: string;
  danger?: boolean;
  children: React.ReactNode;
};

/** What a row of a tree can do, a 24px button that is grey under the pointer, red for the one that deletes. */
export const TreeAction = React.forwardRef<HTMLButtonElement, TreeActionProps>(
  ({ label, danger = false, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "size-[24px] flex items-center justify-center bg-transparent text-foreground cursor-pointer outline-none transition-colors duration-100 motion-reduce:transition-none [&_svg]:size-[16px] [&_svg]:stroke-[1.25] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d99ff]",
        danger
          ? "hover:bg-[#c62828]/15 hover:text-[#c62828]"
          : "hover:bg-black/10 hover:text-black",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);

TreeAction.displayName = "TreeAction";
