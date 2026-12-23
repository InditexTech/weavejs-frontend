// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type React from "react";

/** A pill that opens a page of the documentation in a new tab. */
export const DocsChip = ({
  children,
  href,
}: Readonly<{ children: React.ReactNode; href: string }>) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="border border-[#c9c9c9] px-1.5 py-px font-mono text-[10px] text-[#444] transition-colors hover:border-[#1a1a1a] hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0d99ff] motion-reduce:transition-none"
  >
    {children}
    <span className="sr-only"> (documentation, opens in a new tab)</span>
  </a>
);
