// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createRouter } from "@tanstack/react-router";
import { RouteError } from "@/components/error/route-error";
import { NotFound } from "@/components/not-found/not-found";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: NotFound,
    // Pages swap quietly instead of cutting; the sidebar stays put (see globals.css).
    defaultViewTransition: true,
  });

  if (typeof document !== "undefined") {
    const root = document.documentElement;
    router.subscribe("onBeforeNavigate", ({ hrefChanged }) => {
      if (hrefChanged) root.setAttribute("data-navigating", "");
    });
    router.subscribe("onResolved", () => settleMountFades(root));
  }

  return router;
}

// Mount fades are switched off while a page change cross-fades (see globals.css).
// Switching them back on would replay them, so what is on screen is retired first.
function settleMountFades(root: HTMLElement) {
  const done = () => {
    document
      .querySelectorAll(".room-fade-in, .room-card-in")
      .forEach((el) => el.classList.add("mount-played"));
    root.removeAttribute("data-navigating");
  };
  const wait = () => {
    let active = false;
    try {
      active = root.matches(":active-view-transition");
    } catch {
      active = false;
    }
    if (active) requestAnimationFrame(wait);
    else done();
  };
  requestAnimationFrame(() => requestAnimationFrame(wait));
}
