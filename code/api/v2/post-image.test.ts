// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { postImage } from "./post-image";
import { getImages } from "./get-images";

const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ image: {} }));
vi.stubGlobal("fetch", fetchMock);

const file = new File(["x"], "a.png", { type: "image/png" });
const body = () => fetchMock.mock.calls[0][1]!.body as FormData;

describe("images api", () => {
  afterEach(() => fetchMock.mockClear());

  it("sends the parent only when there is one", async () => {
    await postImage("room", "id", file);
    expect(body().has("parentImageId")).toBe(false);

    fetchMock.mockClear();
    await postImage("room", "id", file, "parent");
    expect(body().get("parentImageId")).toBe("parent");
  });

  it("rejects a failed upload", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 400 }));

    await expect(postImage("room", "id", file)).rejects.toThrow("400");
  });

  it("asks for the versions only when told", async () => {
    await getImages("room");
    await getImages("room", 0, 20, true);

    expect(fetchMock.mock.calls[0][0]).not.toContain("includeVersions");
    expect(fetchMock.mock.calls[1][0]).toContain("includeVersions=true");
  });
});
