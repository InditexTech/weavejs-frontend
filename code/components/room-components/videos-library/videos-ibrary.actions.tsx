// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { Trash } from "lucide-react";
import { WeaveStateElement } from "@inditextech/weave-types";
import { delVideo } from "@/api/del-video";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { HeaderAction } from "../header-action";
import { VideoEntity } from "./types";
import { useGetSession } from "../hooks/use-get-session";

type VideoLibraryActions = {
  videos: VideoEntity[];
  appVideos: WeaveStateElement[];
  selectedVideos: VideoEntity[];
};

export const VideosLibraryActions = ({
  videos,
  appVideos,
  selectedVideos,
}: Readonly<VideoLibraryActions>) => {
  const instance = useWeave((state) => state.instance);

  const clientId = useCollaborationRoom((state) => state.clientId);
  const room = useCollaborationRoom((state) => state.room);

  const { session } = useGetSession();

  const mutationDelete = useMutation({
    mutationFn: async (videoId: string) => {
      return await delVideo(
        session?.user.id ?? "",
        clientId ?? "",
        room ?? "",
        videoId,
      );
    },
    onMutate: () => {
      const toastId = toast.loading("Requesting videos deletion...");
      return { toastId };
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSettled: (_, __, ___, context: any) => {
      if (context?.toastId) {
        toast.dismiss(context.toastId);
      }
    },
    onError() {
      toast.error("Error requesting videos deletion.");
    },
  });

  const handleDeleteVideo = React.useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (video: any) => {
      if (!instance) {
        return;
      }

      mutationDelete.mutate(video.videoId);
    },
    [instance, mutationDelete],
  );

  const realSelectedVideos = React.useMemo(() => {
    return selectedVideos.filter((video) => videos.includes(video));
  }, [selectedVideos, videos]);

  const inUseSelectedVideos = React.useMemo(() => {
    const inUse = [];

    for (const video of realSelectedVideos) {
      const appVideo = appVideos.find(
        (appVideo) => appVideo.props.videoId === video.videoId,
      );
      if (typeof appVideo !== "undefined") {
        inUse.push(video);
      }
    }

    return inUse;
  }, [realSelectedVideos, appVideos]);

  const actions = React.useMemo(() => {
    const selectionActions = [];

    selectionActions.push(
      <HeaderAction
        key="delete-selected"
        ariaLabel="Delete selected"
        label={
          inUseSelectedVideos.length > 0
            ? "Some are in use, they cannot be deleted"
            : "Delete selected"
        }
        disabled={
          realSelectedVideos.length === 0 || inUseSelectedVideos.length > 0
        }
        icon={<Trash className="text-[#c62828]" />}
        onClick={() => {
          for (const video of realSelectedVideos) {
            handleDeleteVideo(video);
          }
        }}
      />,
    );

    return selectionActions;
  }, [handleDeleteVideo, inUseSelectedVideos.length, realSelectedVideos]);

  if (!instance) {
    return null;
  }

  return (
    <>
      {actions}
      {actions.length > 0 && (
        <div
          role="separator"
          className="mx-[4px] h-[16px] w-[1px] shrink-0 bg-[#c9c9c9]"
        />
      )}
    </>
  );
};
