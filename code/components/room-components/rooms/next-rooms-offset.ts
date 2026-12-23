// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

type RoomsPage = { items?: unknown[]; total?: number };

/**
 * Where the next page of rooms starts, or `undefined` when they are all there.
 * A page that failed to load (null) has nothing to continue from.
 */
export function nextRoomsOffset<T extends RoomsPage>(
  lastPage: T | null | undefined,
  allPages: (T | null | undefined)[],
): number | undefined {
  if (typeof lastPage?.total !== "number") return undefined;

  const loadedSoFar = allPages.reduce(
    (sum, page) => sum + (page?.items?.length ?? 0),
    0,
  );
  return loadedSoFar < lastPage.total ? loadedSoFar : undefined;
}
