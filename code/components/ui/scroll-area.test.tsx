// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { ScrollArea } from "./scroll-area";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => cleanup());

describe("ScrollArea", () => {
  it("hands out the element that scrolls and lets it be bounded by the root", () => {
    const ref = React.createRef<HTMLDivElement>();

    const { container } = render(
      <ScrollArea
        viewportRef={ref}
        viewportClassName="max-h-[inherit]"
        className="max-h-[100px]"
      >
        <div>content</div>
      </ScrollArea>,
    );

    const viewport = container.querySelector(
      "[data-slot='scroll-area-viewport']",
    );
    expect(ref.current).toBe(viewport);
    expect(viewport?.className).toContain("max-h-[inherit]");
  });
});
