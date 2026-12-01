// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useCollaborationRoom } from "@/store/store";
import useHandleRouteParams from "./use-handle-route-params";

vi.mock("@tanstack/react-router", () => ({
  useParams: () => ({ roomId: "room-a" }),
  useSearch: () => ({}),
}));

describe("useHandleRouteParams", () => {
  it("takes the id of the room from the address", () => {
    const view = renderHook(() => useHandleRouteParams());
    expect(useCollaborationRoom.getState().room).toBe("room-a");
    view.unmount();
  });

  it("leaves nothing of the room behind, so the next one does not start from it", () => {
    const store = useCollaborationRoom.getState();
    const view = renderHook(() => useHandleRouteParams());

    store.setPagesActualPage(1);
    store.setPagesActualPageId("room-a-page-1");
    store.setRoomDataStatus("success");
    store.setAfterLoadFit(true);
    store.setRoomInfoError(new Error("nope") as never);

    view.unmount();

    const after = useCollaborationRoom.getState();
    expect(after.room).toBeUndefined();
    expect(after.pages.actualPageId).toBeNull();
    expect(after.pages.actualPage).toBe(0);
    expect(after.dataStatus).toBe("pending");
    expect(after.afterLoadFit).toBe(false);
    expect(after.roomInfo.data).toBeUndefined();
    expect(after.roomInfo.error).toBeUndefined();
  });
});
