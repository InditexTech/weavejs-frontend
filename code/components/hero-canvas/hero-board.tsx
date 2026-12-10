// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Handles } from "@/components/home/canvas-bits";

/**
 * The header of a page as a piece of the Weave.js board: the title is an object that is picked,
 * with its box and handles, and the live scene of the page works beside it. The board goes
 * from edge to edge of the page; on a very wide screen the scene stops growing and the board goes on.
 * Below `lg` it is a plain header.
 */
export const HeroBoard = ({
  tag,
  scene,
  children,
}: Readonly<{
  /** The name of the picked object, as its label says it. */
  tag: string;
  scene: React.ReactNode;
  children: React.ReactNode;
}>) => (
  <header className="pb-8 lg:mb-10 lg:-mx-8 lg:border-y lg:border-[#e5e5e5] lg:bg-[radial-gradient(circle,#d4d4d4_1px,transparent_1.5px)] lg:bg-[length:20px_20px] lg:px-8 lg:py-10">
    <div className="lg:grid lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)] lg:items-center lg:gap-10">
      <div className="relative flex flex-col gap-1 lg:gap-3 lg:border lg:border-dashed lg:border-neutral-900 lg:bg-white lg:p-8">
        <div aria-hidden="true" className="hidden lg:block">
          <Handles />
          <span className="absolute -left-px -top-[22px] bg-neutral-900 px-1.5 font-mono text-[10px] leading-[18px] text-white">
            {tag}
          </span>
        </div>
        {children}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto hidden w-full max-w-[1120px] select-none lg:block"
      >
        <React.Suspense fallback={null}>{scene}</React.Suspense>
      </div>
    </div>
  </header>
);
