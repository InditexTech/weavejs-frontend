// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";
import { getStandaloneImages } from "@/api/standalone/get-standalone-images";
import { postStandaloneImage } from "@/api/standalone/post-standalone-image";
import { useCollaborationRoom } from "@/store/store";
import { useStandaloneUseCase } from "../store/store";

/** The images of the room, in the order they were uploaded. */
export const useStandaloneImages = () => {
  const roomId = useCollaborationRoom((state) => state.room);

  const query = useInfiniteQuery({
    queryKey: ["getStandaloneImages", roomId ?? ""],
    queryFn: async ({ pageParam }) => {
      return await getStandaloneImages(
        roomId ?? "",
        20,
        pageParam as unknown as string,
      );
    },
    select: (newData) => newData, // keep shape stable
    structuralSharing: true,
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.continuationToken,
    enabled: !!roomId,
  });

  const images = React.useMemo<string[]>(
    () => query.data?.pages.flatMap((page) => page.images) ?? [],
    [query.data],
  );

  return { ...query, images, roomId };
};

export const imageUrl = (roomId: string, imageId: string) =>
  `${import.meta.env.VITE_API_ENDPOINT}/weavejs/standalone/${roomId}/images/${imageId}`;

/** Uploads an image to the room and refreshes the list of images. */
export const useUploadStandaloneImage = () => {
  const roomId = useCollaborationRoom((state) => state.room);
  const setUploadingImage = useStandaloneUseCase(
    (state) => state.setUploadingImage,
  );
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (file: File) =>
      await postStandaloneImage(roomId ?? "", file),
  });

  return React.useCallback(
    (file: File) => {
      setUploadingImage(true);
      mutation.mutate(file, {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ["getStandaloneImages", roomId ?? ""],
          });
        },
        onError: (ex) => {
          console.error(ex);
          toast.error("Couldn't upload the image. Try again.");
        },
        onSettled: () => {
          setUploadingImage(false);
        },
      });
    },
    [roomId, mutation, queryClient, setUploadingImage],
  );
};
