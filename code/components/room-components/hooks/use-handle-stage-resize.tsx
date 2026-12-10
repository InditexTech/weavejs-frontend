// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useWeave } from "@inditextech/weave-react";
import React from "react";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";

export const useHandleStageResize = () => {
  const instance = useWeave((state) => state.instance);
  const roomLoaded = useWeave((state) => state.room.loaded);
  const status = useWeave((state) => state.status);

  const setAfterLoadFit = useCollaborationRoom(
    (state) => state.setAfterLoadFit,
  );

  const lastSize = React.useRef<{ width: number; height: number }>();

  React.useEffect(() => {
    if (!instance) return;

    // The page is fitted until it has been once; after that a resize, such as a
    // panel that opens, keeps what the user is looking at where it is: the centre
    // of the canvas stays the centre.
    const handleStageResize = ({
      width,
      height,
    }: {
      width: number;
      height: number;
    }) => {
      const previous = lastSize.current;
      lastSize.current = { width, height };

      // resizing clears the canvas: draw it again now, not on the next frame
      instance.getStage().draw();

      if (!(status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded)) return;

      if (!useCollaborationRoom.getState().afterLoadFit || !previous) {
        instance.triggerAction("fitToPageTool", {
          previousAction: "selectionTool",
          overrideZoom: false,
        });
        return;
      }

      const stage = instance.getStage();
      stage.x(stage.x() + (width - previous.width) / 2);
      stage.y(stage.y() + (height - previous.height) / 2);
      instance.emitEvent("onStageMove");
    };

    const handleOnFitToPage = () => {
      setTimeout(() => {
        setAfterLoadFit(true);
      }, 0);
    };

    instance.addEventListener("onFitToPage", handleOnFitToPage);
    instance.addEventListener("onStageResize", handleStageResize);

    return () => {
      instance.removeEventListener("onFitToPage", handleOnFitToPage);
      instance.removeEventListener("onStageResize", handleStageResize);
    };
  }, [instance, status, roomLoaded]);
};
