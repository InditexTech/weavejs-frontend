// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

type SidebarHeaderProps = {
  children: React.ReactNode;
  actions?: React.ReactNode;
};

/** The header of every panel: 44px, the title at the left and what it can do at the right. */
export const SidebarHeader = ({
  children,
  actions,
}: Readonly<SidebarHeaderProps>) => {
  return (
    <div className="w-full h-[44px] shrink-0 px-[12px] bg-white flex justify-between items-center gap-2 border-b-[0.5px] border-[#c9c9c9]">
      <div className="min-w-0 flex items-center font-inter text-[13px] font-normal text-[#1a1a1a]">
        {children}
      </div>
      {actions && (
        <div className="shrink-0 flex justify-end items-center gap-[4px]">
          {actions}
        </div>
      )}
    </div>
  );
};
