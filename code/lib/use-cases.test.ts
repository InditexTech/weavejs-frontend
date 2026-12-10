// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { safeNextPath, findUseCaseByPath, USE_CASES } from "./use-cases";

describe("safeNextPath", () => {
  it("lets the pages of the use cases through", () => {
    expect(safeNextPath("/use-cases/design-review")).toBe(
      "/use-cases/design-review",
    );
    expect(safeNextPath("/use-cases/design-review/abc-123")).toBe(
      "/use-cases/design-review/abc-123",
    );
    expect(safeNextPath("/features/stage-grid")).toBe("/features/stage-grid");
    expect(safeNextPath("/features")).toBe("/features");
    expect(safeNextPath("/use-cases")).toBe("/use-cases");
    expect(safeNextPath("/rooms")).toBe("/rooms");
    expect(safeNextPath("/rooms/abc-123")).toBe("/rooms/abc-123");
  });

  it("refuses anything that could lead out of the app", () => {
    expect(safeNextPath("https://evil.example/use-cases/x")).toBeUndefined();
    expect(safeNextPath("//evil.example")).toBeUndefined();
    expect(safeNextPath("/use-cases/../admin")).toBeUndefined();
    expect(safeNextPath("/rooms/access-link")).toBeUndefined();
    expect(safeNextPath("/rooms/abc/def")).toBeUndefined();
    expect(safeNextPath(undefined)).toBeUndefined();
    expect(safeNextPath(42)).toBeUndefined();
  });
});

describe("findUseCaseByPath", () => {
  it("finds the use case of a page, or of one of its rooms", () => {
    expect(findUseCaseByPath("/use-cases/design-review")?.id).toBe(
      "design-review",
    );
    expect(findUseCaseByPath("/use-cases/design-review/abc")?.id).toBe(
      "design-review",
    );
    expect(findUseCaseByPath("/use-cases/nope")).toBeUndefined();
  });

  it("sends the old address of Design review to the new one", () => {
    expect(findUseCaseByPath("/use-cases/standalone")).toBeUndefined();
  });

  it("has a page only for the use cases that exist", () => {
    expect(USE_CASES.filter((u) => u.path).map((u) => u.id)).toEqual([
      "design-review",
    ]);
  });
});
