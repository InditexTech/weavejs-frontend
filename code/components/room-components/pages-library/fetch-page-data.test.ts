// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it, vi } from "vitest";
import { fetchPageData } from "./fetch-page-data";

describe("fetchPageData", () => {
  it("gives the data of the page, with the overlay up while it is fetched", async () => {
    const calls: boolean[] = [];
    const data = await fetchPageData(
      async () => ({ roomData: "data" }),
      (fetching) => calls.push(fetching),
    );
    expect(data).toBe("data");
    expect(calls).toEqual([true, false]);
  });

  it("opens the page empty when the fetch fails, and takes the overlay away", async () => {
    const calls: boolean[] = [];
    const data = await fetchPageData(
      async () => {
        throw new Error("Error loading room data or image fallback data");
      },
      (fetching) => calls.push(fetching),
    );
    expect(data).toBeUndefined();
    expect(calls).toEqual([true, false]);
  });

  it("asks for the data once", async () => {
    const fetchData = vi.fn(async () => ({ roomData: 1 }));
    await fetchPageData(fetchData, () => {});
    expect(fetchData).toHaveBeenCalledTimes(1);
  });
});
