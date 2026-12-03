// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

type ColorTokenProps = {
  color: string;
};

export const ColorToken = ({ color }: Readonly<ColorTokenProps>) => {
  return (
    <div
      className="group flex w-full cursor-grab flex-col border-[0.5px] border-[#c9c9c9] bg-white transition-colors duration-100 hover:border-black active:cursor-grabbing motion-reduce:transition-none"
      draggable="true"
      data-colortoken={color}
      title={`Drag to apply ${color}`}
    >
      <div
        className="pointer-events-none aspect-[4/3] w-full border-b-[0.5px] border-[#c9c9c9]"
        style={{ background: color }}
      />
      <div className="pointer-events-none flex h-[28px] items-center px-2 font-mono text-[11px] uppercase tracking-wide text-[#1a1a1a]">
        {color}
      </div>
    </div>
  );
};
