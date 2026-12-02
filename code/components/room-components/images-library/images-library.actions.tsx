// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { BrushCleaning, LayoutPanelTop, Trash } from "lucide-react";
import { WeaveStateElement } from "@inditextech/weave-types";
import { delImage } from "@/api/v2/del-image";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { postRemoveBackground as postRemoveBackgroundV2 } from "@/api/v2/post-remove-background";
import { HeaderAction } from "../header-action";
import { ImageEntity } from "./types";
import { useGetSession } from "../hooks/use-get-session";
import { ImageInfo, useAddTemplateToRoom } from "@/store/add-template-to-room";

type ImagesLibraryActions = {
  images: ImageEntity[];
  appImages: WeaveStateElement[];
  selectedImages: ImageEntity[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setSelectedImages: any;
  onOptimisticDelete: (imageId: string) => void;
  onRollbackDelete: (imageId: string) => void;
};

export const ImagesLibraryActions = ({
  images,
  appImages,
  selectedImages,
  setSelectedImages,
  onOptimisticDelete,
  onRollbackDelete,
}: Readonly<ImagesLibraryActions>) => {
  const instance = useWeave((state) => state.instance);

  const apiEndpoint = import.meta.env.VITE_API_V2_ENDPOINT;
  const hubName = import.meta.env.VITE_API_ENDPOINT_HUB_NAME;

  const { session } = useGetSession();

  const clientId = useCollaborationRoom((state) => state.clientId);
  const room = useCollaborationRoom((state) => state.room);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );

  const setRoomAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setRoom,
  );
  const setPageAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setPage,
  );
  const setStepAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setStep,
  );
  const setTemplateAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setTemplate,
  );
  const setTemplateParametersAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setTemplateParameters,
  );
  const setImagesAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setImages,
  );
  const setVisibleAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setVisible,
  );
  const setInitializedAddTemplateToPageDialog = useAddTemplateToRoom(
    (state) => state.setInitialized,
  );

  const mutationUploadV2 = useMutation({
    mutationFn: async ({
      userId,
      clientId,
      imageId,
      image,
    }: {
      userId: string;
      clientId: string;
      imageId: string;
      image: {
        dataBase64: string;
        contentType: string;
      };
    }) => {
      return await postRemoveBackgroundV2(
        userId,
        clientId,
        room ?? "",
        imageId,
        image,
      );
    },
    onMutate: () => {
      const toastId = toast.loading("Requesting images background removal...");
      return { toastId };
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSettled: (_, __, ___, context: any) => {
      if (context?.toastId) {
        toast.dismiss(context.toastId);
      }
    },
    onError() {
      toast.error("Error requesting images background removal.");
    },
  });

  const mutationDelete = useMutation({
    mutationFn: async (imageId: string) => {
      return await delImage(
        session?.user.id ?? "",
        clientId ?? "",
        room ?? "",
        imageId,
      );
    },
    onMutate: (imageId: string) => {
      const toastId = toast.loading("Requesting images deletion...");
      onOptimisticDelete(imageId);
      return { toastId, imageId };
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSettled: (_, __, ___, context: any) => {
      if (context?.toastId) {
        toast.dismiss(context.toastId);
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError(_, __, context: any) {
      if (context?.imageId) {
        onRollbackDelete(context.imageId);
      }
      toast.error("Error requesting images deletion.");
    },
  });

  const handleDeleteImage = React.useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (image: any) => {
      if (!instance) {
        return;
      }

      mutationDelete.mutate(image.imageId);
    },
    [instance, mutationDelete],
  );

  const handleRemoveBackground = React.useCallback(
    (image: ImageEntity) => {
      if (!instance) {
        return;
      }

      const element = document.querySelector(
        `img[id="${image.imageId}"]`,
      ) as HTMLImageElement | null;

      if (!element) {
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = element.naturalWidth;
      canvas.height = element.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(element, 0, 0);

        const dataBase64Url = canvas.toDataURL("image/png");

        const dataBase64 = dataBase64Url.split(",")[1];

        canvas.remove();

        mutationUploadV2.mutate({
          userId: session?.user.id ?? "",
          clientId: clientId ?? "",
          imageId: uuidv4(),
          image: {
            dataBase64,
            contentType: "image/png",
          },
        });
      }
    },
    [instance, clientId, session, mutationUploadV2],
  );

  const realSelectedImages = React.useMemo(() => {
    return selectedImages.filter((image) => images.includes(image));
  }, [selectedImages, images]);

  const inUseSelectedImages = React.useMemo(() => {
    const inUse = [];

    for (const image of realSelectedImages) {
      const appImage = appImages.find(
        (appImage) => appImage.props.imageId === image.imageId,
      );
      if (typeof appImage !== "undefined") {
        inUse.push(image);
      }
    }

    return inUse;
  }, [realSelectedImages, appImages]);

  const allRealImages = React.useMemo(() => {
    return realSelectedImages.every((image) =>
      ["completed"].includes(image.status),
    );
  }, [realSelectedImages]);

  const actions = React.useMemo(() => {
    const selectionActions = [];

    const hasSelection = realSelectedImages.length > 0;

    selectionActions.push(
      <HeaderAction
        key="template-selected"
        ariaLabel="Create a page from a template"
        label="Create a page from a template"
        disabled={!hasSelection || !allRealImages}
        icon={<LayoutPanelTop />}
        onClick={() => {
          if (!room) return;

          if (!actualPageId) return;

          setRoomAddTemplateToPageDialog({
            id: room,
            name: "",
            create: false,
          });
          setPageAddTemplateToPageDialog({
            id: actualPageId,
            name: "",
          });
          setStepAddTemplateToPageDialog("select-template");
          setTemplateAddTemplateToPageDialog(undefined);
          setTemplateParametersAddTemplateToPageDialog({});

          const selectedImagesInfo: ImageInfo[] = selectedImages.map(
            (image) => ({
              id: image.imageId,
              url: `${apiEndpoint}/${hubName}/rooms/${room}/images/${image.imageId}`,
              size: {
                width: image.width ?? 0,
                height: image.height ?? 0,
              },
            }),
          );
          const sortedSelectedImagesInfo = selectedImagesInfo.sort((a, b) =>
            a.id.localeCompare(b.id),
          );

          setImagesAddTemplateToPageDialog(sortedSelectedImagesInfo);
          setVisibleAddTemplateToPageDialog(true);
          setInitializedAddTemplateToPageDialog(false);
        }}
      />,
    );

    selectionActions.push(
      <div
        key="template-separator"
        role="separator"
        className="mx-[4px] h-[16px] w-[1px] shrink-0 bg-[#c9c9c9]"
      />,
    );

    selectionActions.push(
      <HeaderAction
        key="remove-background-selected-images"
        ariaLabel="Remove the background of the selected"
        label="Remove the background of the selected"
        icon={<BrushCleaning />}
        disabled={!hasSelection || !allRealImages}
        onClick={() => {
          for (const image of realSelectedImages) {
            handleRemoveBackground(image);
          }
        }}
      />,
    );

    selectionActions.push(
      <HeaderAction
        key="delete-selected"
        ariaLabel="Delete selected"
        label={
          inUseSelectedImages.length > 0
            ? "Some are in use, they cannot be deleted"
            : "Delete selected"
        }
        disabled={!hasSelection || inUseSelectedImages.length > 0}
        icon={<Trash className="text-[#c62828]" />}
        onClick={() => {
          for (const image of realSelectedImages) {
            handleDeleteImage(image);
          }
          setSelectedImages([]);
        }}
      />,
    );

    return selectionActions;
  }, [
    handleDeleteImage,
    handleRemoveBackground,
    inUseSelectedImages.length,
    realSelectedImages,
    allRealImages,
    setSelectedImages,
  ]);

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
