// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";

type TileActionProps = {
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

/** A button over the corner of a tile: 28px, square, white, and grey or red under the pointer. */
export const TileAction = ({
  label,
  danger = false,
  disabled = false,
  onClick,
  children,
}: Readonly<TileActionProps>) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={cn(
      "size-[28px] flex items-center justify-center bg-white/95 text-[#595959] border-[0.5px] border-[#c9c9c9] rounded-none cursor-pointer outline-none transition-colors duration-100 motion-reduce:transition-none [&_svg]:size-[16px] [&_svg]:stroke-[1.25]",
      "focus-visible:ring-2 focus-visible:ring-[#0d99ff] disabled:cursor-not-allowed disabled:text-[#c9c9c9]",
      danger
        ? "hover:enabled:bg-[#fde8e8] hover:enabled:text-[#c62828]"
        : "hover:enabled:bg-[#f2f2f2] hover:enabled:text-black",
    )}
  >
    {children}
  </button>
);

/** The buttons of a tile: out of sight until the pointer is on it or one of them has the focus. */
export const TileActions = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => (
  <div className="absolute top-[8px] right-[8px] z-10 hidden group-hover:flex group-has-[:focus-visible]:flex gap-[4px]">
    {children}
  </div>
);
