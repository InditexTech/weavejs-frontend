// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

type Named<T> = { name: string; children?: T[] };

/**
 * The items whose name has the text, with what holds them: a group stays when
 * something in it matches, and with what matches, so the match can be found.
 * An item that matches keeps all that is in it.
 */
export function filterTree<T extends Named<T>>(items: T[], text: string): T[] {
  const needle = text.trim().toLowerCase();
  if (!needle) return items;

  const keep = (item: T): T | undefined => {
    if (item.name.toLowerCase().includes(needle)) return item;
    const children = (item.children ?? [])
      .map(keep)
      .filter((child): child is T => child !== undefined);
    return children.length > 0 ? { ...item, children } : undefined;
  };

  return items.map(keep).filter((item): item is T => item !== undefined);
}
