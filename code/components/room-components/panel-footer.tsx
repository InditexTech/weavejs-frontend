// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

type PanelCountFooterProps = {
  count: number;
  of?: number;
  singular: string;
  plural: string;
};

const PANEL_FOOTER_CLASS =
  "mt-auto w-full h-[40px] shrink-0 px-[12px] bg-white flex items-center border-t-[0.5px] border-[#c9c9c9] font-inter text-[12px] font-light text-[#595959] tabular-nums";

export const PanelFooter = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => (
  <div className={PANEL_FOOTER_CLASS}>{children}</div>
);

/** The foot of a panel that lists things: 40px at the bottom, with how many there are. */
export const PanelCountFooter = ({
  count,
  of,
  singular,
  plural,
}: Readonly<PanelCountFooterProps>) => (
  <div className="mt-auto w-full h-[40px] shrink-0 px-[12px] bg-white flex items-center border-t-[0.5px] border-[#c9c9c9] font-inter text-[12px] font-light text-[#595959] tabular-nums">
    {count.toLocaleString("en-US")}
    {of === undefined ? "" : ` of ${of.toLocaleString("en-US")}`}{" "}
    {count === 1 && of === undefined ? singular : plural}
  </div>
);
