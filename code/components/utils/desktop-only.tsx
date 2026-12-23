// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

/** The page on desktop widths; below that, says what it needs instead of a broken layout. */
export function DesktopOnly({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="hidden lg:block w-full h-full">{children}</div>
      <div
        role="status"
        className="flex lg:hidden justify-center items-center text-center w-full h-full p-6 text-balance"
      >
        <p>
          <b>Weave.js</b> only works on resolutions greater than <b>1024px</b>{" "}
          (desktop devices).
        </p>
      </div>
    </>
  );
}
