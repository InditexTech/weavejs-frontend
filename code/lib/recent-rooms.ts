// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type OpenedRoom = { roomId: string; openedAt: number };

/** More than are shown, for the ones that are gone by the time they are asked for. */
export const REMEMBERED_ROOMS = 6;

const keyOf = (userId: string) => `weave.recent-rooms.${userId}`;

const storageOf = () => {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
};

/** The rooms this user opened in this browser, the last one first. */
export function openedRooms(
  userId: string,
  storage: Pick<Storage, "getItem"> | null = storageOf(),
): OpenedRoom[] {
  if (!storage) return [];
  try {
    const parsed: unknown = JSON.parse(storage.getItem(keyOf(userId)) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OpenedRoom =>
        typeof item?.roomId === "string" && typeof item?.openedAt === "number",
    );
  } catch {
    return [];
  }
}

/** Notes that a room was just opened; it goes first and is never there twice. */
export function rememberRoom(
  userId: string,
  roomId: string,
  now = Date.now(),
  storage: Pick<Storage, "getItem" | "setItem"> | null = storageOf(),
) {
  if (!storage || !roomId) return;
  const rest = openedRooms(userId, storage).filter((r) => r.roomId !== roomId);
  const next = [{ roomId, openedAt: now }, ...rest].slice(0, REMEMBERED_ROOMS);
  try {
    storage.setItem(keyOf(userId), JSON.stringify(next));
  } catch {
    // Storage full or off: going back to a room is only a convenience.
  }
}
