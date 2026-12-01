// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Presentation } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ToolbarMenu } from "../toolbar/toolbar-menu";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import { useIsRoomReady } from "../hooks/use-is-room-ready";
import { useBuildPresentation } from "../hooks/use-build-presentation";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { getAllPages } from "@/api/pages/get-all-pages";

type PresentationToolbarProps = {
  /** Where the menu opens: up from the bottom bar, down from the top bar. */
  side?: "top" | "bottom";
};

export const PresentationToolbar = ({
  side = "top",
}: Readonly<PresentationToolbarProps>) => {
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

  const isRoomReady = useIsRoomReady();

  React.useEffect(() => {
    let presentationInstanceId = null;
    if (typeof sessionStorage !== "undefined") {
      try {
        presentationInstanceId = JSON.parse(
          sessionStorage.getItem(`weave_${roomId}_presentation_instance_id`) ||
            "{}",
        );
      } catch (ex) {
        console.error(
          "Error parsing presentation instance id from storage",
          ex,
        );
        presentationInstanceId = null;
      }

      setPresentationInstanceId(presentationInstanceId);
      if (presentationInstanceId === null) {
        setPresentationStatus("idle");
      } else {
        setPresentationStatus("loaded");
      }
    }
  }, []);

  if (!isRoomReady || isRoomSwitching) {
    return null;
  }

  return (
    <>
      <ToolbarMenu
        icon={<Presentation />}
        label="Presentation"
        side={side}
        align="end"
      >
        <DropdownMenuItem
          className="text-xs cursor-pointer rounded-none"
          disabled={presentationStatus === "loading"}
          onSelect={() => {
            triggerPresentationBuild();
          }}
        >
          Build presentation
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-xs cursor-pointer rounded-none"
          disabled={presentationStatus !== "loaded"}
          onSelect={() => {
            setPresentationVisible(true);
          }}
        >
          Presentation mode
        </DropdownMenuItem>
      </ToolbarMenu>
    </>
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
                {Math.round((loadedPages / totalPages) * 100)}%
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
