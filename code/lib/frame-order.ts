// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/**
 * The frames in the order the room keeps. Those it says nothing about, such as
 * new ones, follow in the order they came in.
 */
export function orderFrames<T>(
  frames: T[],
  order: unknown,
  idOf: (frame: T) => string,
): T[] {
  const places = new Map(
    (Array.isArray(order) ? order : []).map((id, place) => [id, place]),
  );
  const placeOf = (frame: T) => places.get(idOf(frame)) ?? places.size;

  return [...frames].sort((a, b) => placeOf(a) - placeOf(b));
}

/** The list with an id moved to a place, kept within the list. */
export function moveTo(ids: string[], id: string, place: number): string[] {
  if (!ids.includes(id)) return ids;

  const rest = ids.filter((other) => other !== id);
  rest.splice(Math.max(0, Math.min(rest.length, place)), 0, id);
  return rest;
}
