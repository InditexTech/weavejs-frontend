// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";

type PropertySectionProps = {
  title?: string;
  action?: React.ReactNode;
  divider?: boolean;
  className?: string;
  children: React.ReactNode;
};

export const PropertySection = ({
  title,
  action,
  divider = true,
  className,
  children,
}: Readonly<PropertySectionProps>) => {
  return (
    <section
      className={cn(
        "px-3 py-3 flex flex-col gap-2",
        divider && "border-b border-[#e5e5e5]",
        className,
      )}
    >
      {title && action ? (
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 font-inter text-xs font-medium">{title}</h3>
          {action}
        </div>
      ) : (
        title && <h3 className="m-0 font-inter text-xs font-medium">{title}</h3>
      )}
      {children}
    </section>
  );
};
