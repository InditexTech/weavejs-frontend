// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Badge } from "@/components/ui/badge";
import { Cloud, CloudCog, CloudOff } from "lucide-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";

/**
 * The state of the connection, when it is not the usual one: while it is
 * fine, who is in the room is the sign that it is.
 */
export const ConnectionStatus = () => {
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  if (isRoomSwitching) {
    return (
      <Badge>
        <Cloud size={18} strokeWidth={1} /> changing page
      </Badge>
    );
  }

  switch (weaveConnectionStatus) {
    case WEAVE_STORE_CONNECTION_STATUS.CONNECTING:
      return (
        <Badge>
          <CloudCog size={18} strokeWidth={1} />
          connecting
        </Badge>
      );
    case WEAVE_STORE_CONNECTION_STATUS.ERROR:
      return (
        <Badge>
          <CloudOff size={18} strokeWidth={1} /> error
        </Badge>
      );
    case WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED:
      return (
        <Badge>
          <CloudOff size={18} strokeWidth={1} /> disconnected
        </Badge>
      );
    default:
      return null;
  }
};
