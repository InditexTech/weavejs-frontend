// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeEach, describe, expect, it } from "vitest";
import {
  SIDEBAR_BOOT_SCRIPT,
  SIDEBAR_STORAGE_KEY,
  readSidebarCollapsed,
  sidebarColumns,
  useSidebar,
} from "./sidebar";

describe("sidebar state", () => {
  beforeEach(() => {
    localStorage.clear();
    useSidebar.setState({ collapsed: false });
  });

  it("starts collapsed and takes the saved choice when hydrated", () => {
    useSidebar.setState({ collapsed: true });
    localStorage.setItem(SIDEBAR_STORAGE_KEY, "false");
    expect(useSidebar.getState().collapsed).toBe(true);
    useSidebar.getState().hydrate();
    expect(useSidebar.getState().collapsed).toBe(false);
  });

  it("is collapsed until the user chooses otherwise", () => {
    expect(readSidebarCollapsed()).toBe(true);
    localStorage.setItem(SIDEBAR_STORAGE_KEY, "false");
    expect(readSidebarCollapsed()).toBe(false);
  });

  it("ignores a value it does not know", () => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, "maybe");
    expect(readSidebarCollapsed()).toBe(true);
  });

  it("remembers the choice", () => {
    useSidebar.setState({ collapsed: false });
    useSidebar.getState().toggle();
    expect(useSidebar.getState().collapsed).toBe(true);
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe("true");
    expect(readSidebarCollapsed()).toBe(true);
    useSidebar.getState().toggle();
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe("false");
    expect(readSidebarCollapsed()).toBe(false);
  });

  it("keeps the width in the page, for the first frame", () => {
    useSidebar.getState().setCollapsed(false);
    expect(document.documentElement.dataset.sidebar).toBe("open");
    useSidebar.getState().setCollapsed(true);
    expect(document.documentElement.dataset.sidebar).toBe("closed");
  });

  it("boots from the saved choice", () => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, "false");
    new Function(SIDEBAR_BOOT_SCRIPT)();
    expect(document.documentElement.dataset.sidebar).toBe("open");
    localStorage.clear();
    new Function(SIDEBAR_BOOT_SCRIPT)();
    expect(document.documentElement.dataset.sidebar).toBe("closed");
  });

  it("names the columns", () => {
    expect(sidebarColumns()).toBe("sidebar-cols");
  });
});
