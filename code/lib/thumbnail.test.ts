// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import Konva from "konva";
import { describe, expect, it } from "vitest";
import { fixFrameTitles, THUMBNAIL_FRAME_TITLE_SIZE } from "./thumbnail";

describe("fixFrameTitles", () => {
  it("gives a zoomed frame title the same size in every thumbnail", () => {
    const title = new Konva.Text({ id: "f1-title", fontSize: 140 });
    const frame = new Konva.Group({ nodeType: "frame" });
    const inner = new Konva.Group();
    inner.add(title);
    frame.add(inner);
    const other = new Konva.Text({ id: "a-title", fontSize: 140 });
    const stage = { find: () => [title, other] } as unknown as Konva.Stage;

    fixFrameTitles(stage);

    expect(title.fontSize()).toBe(THUMBNAIL_FRAME_TITLE_SIZE);
    expect(other.fontSize()).toBe(140);
  });
});
