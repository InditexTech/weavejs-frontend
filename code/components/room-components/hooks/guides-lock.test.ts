// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Weave } from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { getSessionConfig } from "@/components/utils/session-config";
import { setGuidesLocked } from "./guides-lock";

describe("setGuidesLocked", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(useCollaborationRoom, "getState").mockReturnValue({
      roomInfo: { data: { room: { roomId: "room" } } },
    } as ReturnType<typeof useCollaborationRoom.getState>);
  });

  it("locks the guides and keeps it for the room", () => {
    const setCustomGuidesLocked = vi.fn();
    const instance = {
      getPlugin: () => ({ setCustomGuidesLocked }),
    } as unknown as Weave;

    setGuidesLocked(instance, true);

    expect(setCustomGuidesLocked).toHaveBeenCalledWith(true);
    expect(getSessionConfig("room").ui.guides.locked).toBe(true);
    expect(getSessionConfig("another").ui.guides.locked).toBe(false);
  });
});
