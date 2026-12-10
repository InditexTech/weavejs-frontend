// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  COMING_SOON_PATH,
  DOWN_PATH,
  activeGate,
  isAllowedPath,
} from "../../lib/coming-soon";

export default function siteGateMiddleware(event: {
  url: URL;
  res: { headers: Headers };
}) {
  if (!activeGate()) return;

  const { pathname } = event.url;

  if (
    isAllowedPath(pathname) &&
    pathname !== COMING_SOON_PATH &&
    pathname !== DOWN_PATH
  ) {
    return;
  }

  // Keep the requested URL; the app renders the page of the gate in place.
  event.res.headers.set("X-Robots-Tag", "noindex, nofollow");
  event.res.headers.set("Cache-Control", "no-store");
}
