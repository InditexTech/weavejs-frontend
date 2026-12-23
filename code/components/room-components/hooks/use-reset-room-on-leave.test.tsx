// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useCollaborationRoom } from "@/store/store";
import { useResetRoomOnLeave } from "./use-reset-room-on-leave";

const fillTheRoom = () => {
  const store = useCollaborationRoom.getState();
  store.setRoom("room-a");
  store.setPagesActualPage(1);
  store.setPagesActualPageId("room-a-page-1");
  store.setRoomDataStatus("success");
  store.setAfterLoadFit(true);
};

describe("useResetRoomOnLeave", () => {
  it("keeps everything while the room is open", () => {
    const view = renderHook(() => useResetRoomOnLeave());
    fillTheRoom();
    view.rerender();

    const state = useCollaborationRoom.getState();
    expect(state.room).toBe("room-a");
    expect(state.pages.actualPageId).toBe("room-a-page-1");
    expect(state.afterLoadFit).toBe(true);
    view.unmount();
  });

  it("leaves nothing of the room behind once it is closed", () => {
    const view = renderHook(() => useResetRoomOnLeave());
    fillTheRoom();
    view.unmount();

    const state = useCollaborationRoom.getState();
    expect(state.room).toBeUndefined();
    expect(state.pages.actualPageId).toBeNull();
    expect(state.pages.actualPage).toBe(0);
    expect(state.dataStatus).toBe("pending");
    expect(state.afterLoadFit).toBe(false);
    expect(state.roomInfo.data).toBeUndefined();
  });

  it("is not undone by a part of the room that goes away while it is open", () => {
    // The hook is used once, by the page; another component unmounting is not it.
    const page = renderHook(() => useResetRoomOnLeave());
    const loader = renderHook(() => useCollaborationRoom((s) => s.room));
    fillTheRoom();
    loader.unmount();

    expect(useCollaborationRoom.getState().room).toBe("room-a");
    page.unmount();
  });
});
