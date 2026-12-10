// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

/** The live board of a page header: it bleeds to the right edge and is only for screens wide enough to hold it. */
export const HeroBand = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => (
  <div
    aria-hidden="true"
    className="pointer-events-none relative hidden select-none overflow-hidden border-y border-l border-[#e5e5e5] bg-white lg:-mr-8 lg:block"
  >
    <React.Suspense fallback={null}>{children}</React.Suspense>
  </div>
);
