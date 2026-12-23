// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { readPasteContent } from "./paste-content";

const item = (blobs: Record<string, Blob>) =>
  ({
    types: Object.keys(blobs),
    getType: async (type: string) => blobs[type],
  }) as unknown as ClipboardItem;

// jsdom's Blob has no text()
const text = (value: string) =>
  ({ text: async () => value }) as unknown as Blob;

const png = () => new File(["p"], "a.png", { type: "image/png" });

describe("readPasteContent", () => {
  it("reads keyboard text", async () => {
    expect(await readPasteContent({ text: "  hello " })).toEqual({
      kind: "text",
      text: "hello",
    });
  });

  it("reads keyboard images", async () => {
    const file = png();
    expect(await readPasteContent({ files: [file] })).toEqual({
      kind: "images",
      files: [file],
    });
  });

  it("reads menu text from items", async () => {
    const items = [item({ "text/plain": text("menu text") })];
    expect(await readPasteContent({ items })).toEqual({
      kind: "text",
      text: "menu text",
    });
  });

  it("reads menu images from items", async () => {
    const items = [item({ "image/png": new Blob(["p"]) })];
    const content = await readPasteContent({ items });
    expect(content.kind).toBe("images");
    if (content.kind === "images") {
      expect(content.files).toHaveLength(1);
      expect(content.files[0].type).toBe("image/png");
    }
  });

  it("prefers text when text and an image come together", async () => {
    expect(await readPasteContent({ text: "caption", files: [png()] })).toEqual(
      { kind: "text", text: "caption" },
    );

    const items = [
      item({
        "text/plain": text("caption"),
        "image/png": new Blob(["p"]),
      }),
    ];
    expect(await readPasteContent({ items })).toEqual({
      kind: "text",
      text: "caption",
    });
  });

  it("returns none when there is nothing to paste", async () => {
    expect(await readPasteContent({})).toEqual({ kind: "none" });
    expect(await readPasteContent({ text: "   ", files: [] })).toEqual({
      kind: "none",
    });
    expect(
      await readPasteContent({
        items: [item({ "text/html": text("<b>x</b>") })],
      }),
    ).toEqual({ kind: "none" });
  });
});
