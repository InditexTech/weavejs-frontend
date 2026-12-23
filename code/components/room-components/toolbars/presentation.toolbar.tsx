// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Presentation } from "lucide-react";
import { ToolbarButton } from "../toolbar/toolbar-button";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import { useBuildPresentation } from "../hooks/use-build-presentation";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { getAllPages } from "@/api/pages/get-all-pages";

export const PresentationToolbar = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const roomId = useCollaborationRoom((state) => state.room);
  const presentationStatus = useCollaborationRoom(
    (state) => state.presentation.status,
  );
  const setPresentationStatus = useCollaborationRoom(
    (state) => state.setPresentationStatus,
  );
  const setPresentationInstanceId = useCollaborationRoom(
    (state) => state.setPresentationInstanceId,
  );
  const setPresentationVisible = useCollaborationRoom(
    (state) => state.setPresentationVisible,
  );

  const { triggerPresentationBuild } = useBuildPresentation();

  // it is there once the room has run, also while the page changes or the connection is down: then it is greyed out
  const running =
    useWeave((state) => state.status) === WEAVE_INSTANCE_STATUS.RUNNING;
  const hasRun = React.useRef(false);
  if (running) {
    hasRun.current = true;
  }
  const isRoomReady = hasRun.current;

  React.useEffect(() => {
    if (typeof sessionStorage === "undefined") {
      return;
    }

    let presentationInstanceId: string | null = null;
    try {
      const stored = sessionStorage.getItem(
        `weave_${roomId}_presentation_instance_id`,
      );
      presentationInstanceId = stored ? JSON.parse(stored) : null;
    } catch (ex) {
      console.error("Error parsing presentation instance id from storage", ex);
      presentationInstanceId = null;
    }

    setPresentationInstanceId(presentationInstanceId);
    setPresentationStatus(presentationInstanceId ? "loaded" : "idle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isRoomReady) {
    return null;
  }

  // One action: the slides open as soon as they are ready, and are built first when they are not.
  const present = () => {
    setPresentationVisible(true);
    if (presentationStatus !== "loaded" && presentationStatus !== "loading") {
      triggerPresentationBuild();
    }
  };

  return (
    <ToolbarButton
      icon={<Presentation strokeWidth={1} />}
      label={<p>Presentation</p>}
      ariaLabel="Presentation"
      tooltipSide="bottom"
      tooltipSideOffset={14}
      className="hover:bg-[#f2f2f2] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]"
      disabled={isRoomSwitching || !running}
      onClick={present}
    />
  );
};

/** How far the build of the presentation is, while it is built. */
export const PresentationBuildStatus = () => {
  const pageInfo = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );
  const loadedPages = useCollaborationRoom(
    (state) => state.presentation.loadedPages,
  );
  const presentationStatus = useCollaborationRoom(
    (state) => state.presentation.status,
  );

  const { data } = useQuery({
    queryKey: ["getAllPages", pageInfo?.roomId ?? ""],
    queryFn: () => {
      return getAllPages(pageInfo?.roomId ?? "", "active");
    },
    enabled: !!pageInfo?.roomId && presentationStatus === "loading",
  });

  const totalPages = React.useMemo(() => {
    if (!data) {
      return 0;
    }

    return data.items.length;
  }, [data]);

  if (presentationStatus === "loading") {
    return (
      <div className="flex flex-col gap-8 justify-center items-center">
        {presentationStatus === "loading" && (
          <div className="flex gap-3 justify-center items-center">
            <div className="flex gap-3 justify-between items-center">
              <div className="w-full font-mono text-xs text-center whitespace-nowrap">
                Building
              </div>
              <div className="font-mono text-xs text-center whitespace-nowrap">
                {totalPages === 0
                  ? 0
                  : Math.round((loadedPages / totalPages) * 100)}
                %
              </div>
            </div>
            <Progress
              className="w-[120px]"
              value={totalPages === 0 ? 0 : (loadedPages / totalPages) * 100}
            />
            <div className="flex justify-between items-center">
              {data?.length !== 0 && (
                <div className="font-mono text-xs text-center whitespace-nowrap">
                  {`${loadedPages} / ${totalPages}`} slides
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
};
