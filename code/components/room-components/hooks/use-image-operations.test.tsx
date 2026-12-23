// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

const node = {
  closeCrop: vi.fn(),
  getAttrs: () => ({ id: "n1" }),
};
const instance = {
  flipImage: vi.fn(),
  isNodeBusy: () => false,
  exportNodes: vi.fn(),
};
vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({ instance, selection: { nodes: [{ instance: node }] } }),
}));
vi.mock("@/store/store", () => {
  const state = { room: "room", clientId: "client", copyMode: false };
  const hook = (selector: (s: unknown) => unknown) => selector(state);
  hook.getState = () => state;
  return { useCollaborationRoom: hook };
});
vi.mock("@tanstack/react-query", () => ({
  useMutation: () => ({ mutate: vi.fn() }),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("./use-get-session", () => ({
  useGetSession: () => ({ session: undefined }),
}));
import { IMAGE_OPERATIONS, useImageOperations } from "./use-image-operations";

const run = (id: string) =>
  renderHook(() => useImageOperations()).result.current(
    IMAGE_OPERATIONS.find((operation) => operation.id === id)!,
  );

describe("image operations", () => {
  beforeEach(() => vi.clearAllMocks());

  it("flips the image itself", async () => {
    await run("flip-vertical");

    expect(instance.flipImage).toHaveBeenCalledWith(node, { axis: "vertical" });
    expect(instance.exportNodes).not.toHaveBeenCalled();
  });
});
