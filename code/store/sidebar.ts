// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";

export const SIDEBAR_STORAGE_KEY = "weave.sidebar.collapsed";

/** The saved choice; collapsed until the user opens it. */
export function readSidebarCollapsed(): boolean {
  try {
    const stored = globalThis.localStorage?.getItem(SIDEBAR_STORAGE_KEY);
    if (stored === "true") return true;
    if (stored === "false") return false;
  } catch {
    // Fall through to the default.
  }
  return true;
}

type SidebarState = {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggle: () => void;
  /** Takes the saved choice, once the page is in the browser. */
  hydrate: () => void;
};

function save(collapsed: boolean) {
  try {
    globalThis.localStorage?.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
  } catch {
    // Not remembering the choice is fine.
  }
}

/**
 * Runs in the <head>, before the page is painted: the width of the sidebar is
 * decided by `data-sidebar` on <html> (see globals.css), so it is right from
 * the first frame, and does not move when React takes over.
 */
export const SIDEBAR_BOOT_SCRIPT = `try{var c=localStorage.getItem("${SIDEBAR_STORAGE_KEY}");document.documentElement.dataset.sidebar=c==="false"?"open":"closed"}catch(e){document.documentElement.dataset.sidebar="closed"}`;

function setAttribute(collapsed: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.sidebar = collapsed ? "closed" : "open";
}

/** From now on the width of the sidebar may animate, and the sidebar shows. */
function markReady() {
  if (typeof document === "undefined") return;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document.documentElement.dataset.sidebarReady = "true";
    }),
  );
}

// It starts collapsed on the server and in the first render of the browser, so
// both agree; the saved choice is applied right after, while the sidebar is
// still hidden (see markReady).
export const useSidebar = create<SidebarState>((set, get) => ({
  collapsed: true,
  hydrate: () => {
    const collapsed = readSidebarCollapsed();
    setAttribute(collapsed);
    set({ collapsed });
    markReady();
  },
  setCollapsed: (collapsed) => {
    save(collapsed);
    setAttribute(collapsed);
    set({ collapsed });
  },
  toggle: () => get().setCollapsed(!get().collapsed),
}));

/** The columns of a page with the sidebar (the width comes from `data-sidebar`). */
export function sidebarColumns() {
  return "sidebar-cols";
}

export function useSidebarColumns() {
  return sidebarColumns();
}

export const SIDEBAR_ID = "app-sidebar";
