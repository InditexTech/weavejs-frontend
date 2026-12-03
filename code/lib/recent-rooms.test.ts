// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { openedRooms, rememberRoom, REMEMBERED_ROOMS } from "./recent-rooms";

const memory = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
};

describe("recent rooms", () => {
  it("puts the last room opened first and never repeats one", () => {
    const s = memory();
    rememberRoom("u1", "a", 1, s);
    rememberRoom("u1", "b", 2, s);
    rememberRoom("u1", "a", 3, s);
    expect(openedRooms("u1", s)).toEqual([
      { roomId: "a", openedAt: 3 },
      { roomId: "b", openedAt: 2 },
    ]);
  });

  it("keeps a few, and the ones of each user apart", () => {
    const s = memory();
    for (let i = 0; i < REMEMBERED_ROOMS + 3; i++)
      rememberRoom("u1", `r${i}`, i, s);
    rememberRoom("u2", "x", 1, s);
    expect(openedRooms("u1", s)).toHaveLength(REMEMBERED_ROOMS);
    expect(openedRooms("u1", s)[0].roomId).toBe(`r${REMEMBERED_ROOMS + 2}`);
    expect(openedRooms("u2", s)).toEqual([{ roomId: "x", openedAt: 1 }]);
  });

  it("survives a store that is empty, broken or missing", () => {
    expect(openedRooms("u1", null)).toEqual([]);
    expect(openedRooms("u1", { getItem: () => "{nope" })).toEqual([]);
    expect(openedRooms("u1", { getItem: () => '{"a":1}' })).toEqual([]);
    expect(() => rememberRoom("u1", "a", 1, null)).not.toThrow();
  });
});
