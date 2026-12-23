// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { nextRoomsOffset } from "./next-rooms-offset";

const page = (count: number, total: number) => ({
  items: Array.from({ length: count }, (_, i) => i),
  total,
});

describe("nextRoomsOffset", () => {
  it("continues after the rooms that are loaded while there are more", () => {
    const first = page(20, 45);
    expect(nextRoomsOffset(first, [first])).toBe(20);
    const second = page(20, 45);
    expect(nextRoomsOffset(second, [first, second])).toBe(40);
  });

  it("stops when they are all loaded", () => {
    const last = page(5, 45);
    expect(nextRoomsOffset(last, [page(20, 45), page(20, 45), last])).toBe(
      undefined,
    );
  });

  it("has nothing to continue from when the page failed to load", () => {
    expect(nextRoomsOffset(null, [null])).toBeUndefined();
    expect(nextRoomsOffset({}, [{}])).toBeUndefined();
    expect(nextRoomsOffset(undefined, [])).toBeUndefined();
  });
});
