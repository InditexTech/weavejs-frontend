// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/**
 * The data of a page that is about to open, with the overlay of the canvas
 * while it is fetched. A page the server has nothing for opens empty, and the
 * overlay goes whatever happens: a failed fetch must not leave it stuck.
 */
export async function fetchPageData<T>(
  fetchData: () => Promise<{ roomData: T }>,
  setFetching: (fetching: boolean) => void,
): Promise<T | undefined> {
  setFetching(true);
  try {
    return (await fetchData()).roomData;
  } catch {
    return undefined;
  } finally {
    setFetching(false);
  }
}
