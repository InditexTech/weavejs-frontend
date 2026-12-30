// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import {
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  type Weave,
  type WeaveNodesSnappingPlugin,
} from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";

const LOCK_CHANGE = "snappingManager:onCustomGuidesLockedChange";

const getSnapping = (instance: Weave | null) =>
  instance?.getPlugin<WeaveNodesSnappingPlugin>(
    WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  );

/** Locks or unlocks the guides for this person, and keeps it for the room. */
export function setGuidesLocked(instance: Weave | null, locked: boolean) {
  const snapping = getSnapping(instance);
  if (!snapping) return;
  const roomId = useCollaborationRoom.getState().roomInfo.data?.room.roomId;
  if (roomId) {
    const config = getSessionConfig(roomId);
    config.ui.guides.locked = locked;
    setSessionConfig(roomId, config);
  }
  snapping.setCustomGuidesLocked(locked);
}

export function useGuidesLock() {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const [locked, setLocked] = React.useState(false);

  React.useEffect(() => {
    if (!instance) return;
    const sync = () =>
      setLocked(getSnapping(instance)?.areCustomGuidesLocked() ?? false);
    sync();
    instance.addEventListener(LOCK_CHANGE, sync);
    return () => instance.removeEventListener(LOCK_CHANGE, sync);
  }, [instance, status]);

  const toggleLock = React.useCallback(() => {
    const snapping = getSnapping(instance);
    if (snapping) {
      setGuidesLocked(instance, !snapping.areCustomGuidesLocked());
    }
  }, [instance]);

  return { locked, toggleLock };
}

/** Locks the guides again when the room was left that way. */
export function useKeepGuidesLocked() {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const roomId = useCollaborationRoom(
    (state) => state.roomInfo.data?.room.roomId,
  );

  React.useEffect(() => {
    if (!instance || !roomId || status !== "running") return;
    getSnapping(instance)?.setCustomGuidesLocked(
      getSessionConfig(roomId).ui.guides.locked,
    );
  }, [instance, status, roomId]);
}
