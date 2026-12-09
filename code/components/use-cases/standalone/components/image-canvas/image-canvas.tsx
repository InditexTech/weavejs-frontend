// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useStandaloneUseCase } from "../../store/store";
import { getStandaloneInstanceImageData } from "@/api/standalone/get-standalone-instance-image-data";
import { ImageCanvasWeave } from "./image-canvas.weave";
import { useCommentsHandler } from "../../hooks/use-comments-handler";

export const ImageCanvas = () => {
  useCommentsHandler();

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const setInstanceLoading = useStandaloneUseCase(
    (state) => state.setInstanceLoading,
  );

  const { data: roomData, isFetching } = useQuery({
    queryKey: ["standaloneInstanceData", instanceId, managingImageId],
    queryFn: () => {
      if (!managingImageId) {
        throw new Error("Image ID is required to fetch room data");
      }
      return getStandaloneInstanceImageData(instanceId, managingImageId);
    },
    initialData: undefined,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
    enabled: managingImageId !== null,
  });

  React.useEffect(() => {
    setInstanceLoading(isFetching);
  }, [isFetching, setInstanceLoading]);

  const data = React.useMemo(() => {
    if (!roomData) {
      return undefined;
    }
    return roomData.data;
  }, [roomData]);

  // what is going on is on the card of the page of the image, not here
  if (isFetching) {
    return null;
  }

  return <ImageCanvasWeave data={data} />;
};
