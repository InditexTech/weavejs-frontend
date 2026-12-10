// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { renderCookieDeclaration } from "@/lib/onetrust";

const Declaration = React.memo(function Declaration() {
  return <div id="ot-sdk-cookie-policy" suppressHydrationWarning />;
});

/** The cookie list of OneTrust; it is filled by its script, so React never re-renders it. */
export function CookieDeclaration() {
  React.useEffect(() => {
    renderCookieDeclaration();
  }, []);
  return (
    <div className="my-6">
      <Declaration />
    </div>
  );
}
