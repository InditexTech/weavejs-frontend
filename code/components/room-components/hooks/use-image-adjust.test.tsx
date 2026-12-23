// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook, waitFor, act } from "@testing-library/react";

let lock: { user: { id: string } } | undefined;
let nodeProps: Record<string, unknown>;
let status = "connected";
let workloads = true;

const previewAdjustments = vi.fn();
const instance = {
  setMutexLock: vi.fn(),
  releaseMutexLock: vi.fn(),
  getNodeMutexLock: () => lock,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  getStore: () => ({ getUser: () => ({ id: "me" }) }),
  getStage: () => ({
    findOne: () => ({ getAttrs: () => ({ nodeType: "image" }) }),
  }),
  getNodeHandler: () => ({ previewAdjustments }),
};

vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({
      instance,
      connection: { status },
      selection: { nodes: [{}] },
      appState: {
        weave: {
          props: {
            children: [
              { key: "mainLayer", props: { children: [currentNode()] } },
            ],
          },
        },
      },
    }),
}));
vi.mock("@/store/store", () => ({
  useCollaborationRoom: (selector: (s: unknown) => unknown) =>
    selector({ room: "room", features: { workloads } }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("@/lib/image-adjustments/refusal", () => ({
  getRefusal: async () =>
    String(nodeProps.imageURL).endsWith(".gif")
      ? "No animated images"
      : undefined,
}));

const currentNode = () => ({ key: "n1", props: nodeProps });

import { useAdjustAvailability } from "./use-adjust-availability";
import { useImageAdjustments } from "./use-image-adjustments";

const image = (extra: Record<string, unknown> = {}) => ({
  nodeType: "image",
  imageURL: "/a.png",
  ...extra,
});
const availability = () => renderHook(() => useAdjustAvailability("n1"));

describe("adjust availability", () => {
  afterEach(() => {
    cleanup();
    lock = undefined;
    status = "connected";
    workloads = true;
  });

  it("allows an image", () => {
    nodeProps = image();
    const { result } = availability();

    expect(result.current).toMatchObject({ adjustable: true });
    expect(result.current.reason).toBeUndefined();
  });

  it("is absent with workloads off or for other elements", () => {
    nodeProps = image();
    workloads = false;
    expect(availability().result.current.adjustable).toBe(false);

    workloads = true;
    nodeProps = { nodeType: "rectangle" };
    expect(availability().result.current.adjustable).toBe(false);
  });

  it.each([
    ["locked", () => (nodeProps = image({ locked: true })), "Unlock"],
    ["disconnected", () => (status = "disconnected"), "Reconnect"],
    ["taken", () => (lock = { user: { id: "other" } }), "Someone else"],
  ])("is refused when %s", (_, arrange, reason) => {
    nodeProps = image();
    arrange();

    expect(availability().result.current.reason).toContain(reason);
  });

  it("is refused when the SDK refuses it", async () => {
    nodeProps = image({ imageURL: "/a.gif" });
    const { result } = availability();

    await waitFor(() => expect(result.current.reason).toContain("animated"));
  });
});

describe("adjust session", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const session = () =>
    renderHook(() =>
      useImageAdjustments({
        nodeId: "n1",
        imageURL: "/a.png",
        saved: undefined,
      }),
    );

  it("locks only while there are changes", () => {
    const { result, unmount } = session();
    expect(instance.setMutexLock).not.toHaveBeenCalled();

    act(() => result.current.setValues({ brightness: 20 }));

    expect(instance.setMutexLock).toHaveBeenCalledWith({
      nodeIds: ["n1"],
      operation: "image-adjust",
    });

    unmount();
    expect(instance.releaseMutexLock).toHaveBeenCalled();
    expect(previewAdjustments).toHaveBeenLastCalledWith(
      expect.anything(),
      null,
    );
  });

  it("previews changes and compares with the original", () => {
    const { result } = session();

    act(() => result.current.setValues({ brightness: 20 }));
    expect(previewAdjustments).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ brightness: 20 }),
    );

    act(() => result.current.setComparing(true));
    expect(previewAdjustments).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ brightness: 0 }),
    );
  });
});
