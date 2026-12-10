// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

/**
 * The name of a card. On hover or focus of the card (its `group`) the name is
 * underlined from left to right and an arrow slides in after it; the picture
 * above is never touched.
 */
export const CardTitle = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => (
  <div className="flex min-w-0 items-center gap-1.5 font-inter text-base font-normal">
    <span className="truncate bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-left-bottom bg-no-repeat pb-px transition-[background-size] duration-300 ease-out group-hover:bg-[length:100%_1px] group-focus-visible:bg-[length:100%_1px] motion-reduce:transition-none">
      {children}
    </span>
    <span
      aria-hidden="true"
      className="shrink-0 -translate-x-1.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
    >
      →
    </span>
  </div>
);
