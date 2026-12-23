// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  ROOMS_VIEW_STORAGE_KEY,
  readRoomsView,
  useRoomsView,
} from "./use-rooms-view";

describe("rooms view", () => {
  beforeEach(() => localStorage.clear());

  it("defaults to the captions view", () => {
    expect(readRoomsView()).toBe("captions");
    expect(renderHook(() => useRoomsView()).result.current[0]).toBe("captions");
  });

  it("ignores a value it does not know", () => {
    localStorage.setItem(ROOMS_VIEW_STORAGE_KEY, "gallery");
    expect(readRoomsView()).toBe("captions");
  });

  it("remembers the choice", () => {
    const first = renderHook(() => useRoomsView());
    act(() => first.result.current[1]("list"));
    expect(first.result.current[0]).toBe("list");
    expect(localStorage.getItem(ROOMS_VIEW_STORAGE_KEY)).toBe("list");
    const second = renderHook(() => useRoomsView());
    expect(second.result.current[0]).toBe("list");
  });
});
