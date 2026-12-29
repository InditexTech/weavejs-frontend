// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { v4 as uuidv4 } from "uuid";
import { getGlobalEmmiter } from "./use-global-events";

type UseHandleRoomThumbnailChangeProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  room: any;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getImageURL(room: any) {
  const apiEndpoint = import.meta.env.VITE_API_ENDPOINT;
  const hubName = import.meta.env.VITE_API_ENDPOINT_HUB_NAME;
  return `${apiEndpoint}/${hubName}/rooms/${room?.roomId}/thumbnail`;
}

// One cache-busting token per room for the whole visit: a card that is shown
// again (a tab or a search changes) asks for the same URL and gets the image
// from the browser cache instead of loading it, and flashing, again.
const thumbnailTokens = new Map<string, string>();

function buildThumbnailURL(room: { roomId: string }, refresh = false) {
  if (refresh || !thumbnailTokens.has(room.roomId)) {
    thumbnailTokens.set(room.roomId, uuidv4());
  }
  return `${getImageURL(room)}?t=${thumbnailTokens.get(room.roomId)}`;
}

/** Makes the room thumbnail be asked for again, shown or not. */
export const refreshRoomThumbnail = (roomId: string) => {
  thumbnailTokens.delete(roomId);
  getGlobalEmmiter().emit("roomThumbnailUpdated", { roomId, dataURL: "" });
};

export const useHandleRoomThumbnailChange = ({
  room,
}: Readonly<UseHandleRoomThumbnailChangeProps>) => {
  const [thumbnailURL, setThumbnailURL] = React.useState<string>(() =>
    buildThumbnailURL(room),
  );

  React.useEffect(() => {
    const handleRoomThumbnailUpdate = async (payload: {
      roomId: string;
      dataURL: string;
    }) => {
      if (payload.roomId === room.roomId) {
        setThumbnailURL(buildThumbnailURL(room, true));
      }
      if (payload.dataURL && payload.roomId === room.roomId) {
        setThumbnailURL(payload.dataURL);
      }
    };

    const emmiter = getGlobalEmmiter();

    emmiter.on("roomThumbnailUpdated", handleRoomThumbnailUpdate);

    return () => {
      emmiter.off("roomThumbnailUpdated", handleRoomThumbnailUpdate);
    };
  }, [room]);

  return thumbnailURL;
};
