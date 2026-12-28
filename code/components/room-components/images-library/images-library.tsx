// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";
import { useOnInView } from "react-intersection-observer";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { BrushCleaning, Trash2 } from "lucide-react";
import {
  WeaveStateElement,
  WeaveElementAttributes,
} from "@inditextech/weave-types";
import { delImage } from "@/api/v2/del-image";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import { PanelCountFooter } from "../panel-footer";
import { SidebarSelector } from "../sidebar-selector";
import {
  WEAVE_IMAGE_TOOL_ACTION_NAME,
  WEAVE_IMAGES_TOOL_ACTION_NAME,
  // Weave,
  WeaveImagesToolAction,
  WeaveImageToolAction,
  WeaveImagesURL,
  type Weave,
  type WeaveImageNode,
} from "@inditextech/weave-sdk";
import { getImages } from "@/api/get-images";
import { getImages as getImagesV2 } from "@/api/v2/get-images";
import { postRemoveBackground as postRemoveBackgroundV2 } from "@/api/v2/post-remove-background";
import { UploadedImage } from "./uploaded.image";
import { GeneratedImage } from "./generated-image.image";
import {} from "@/components/ui/context-menu";
import { cn } from "@/lib/utils";
import { ImageEntity } from "./types";
import { ImagesLibraryActions } from "./images-library.actions";
import { TileAction, TileActions } from "../tile-actions";
import { SelectAllToggle } from "../select-all-toggle";
import { SidebarHeader } from "../sidebar-header";
import { useIAChat } from "@/store/ia-chat";
import { useGetSession } from "../hooks/use-get-session";
import {
  getImageUsage,
  isImageProtected,
  listedImages,
} from "@/lib/image-adjustments/library";

const IMAGES_LIMIT = 20;

/**
 * Gives the image to be dropped the small picture of the list, so it is what
 * shows on the canvas until the real one arrives.
 */
const showThumbnailWhileLoading = (
  instance: Weave,
  imageId: string | undefined,
  dataURL: string,
) => {
  const imageNode = instance.getNodeHandler<WeaveImageNode>("image");
  // one saved already is better than the one of the list
  if (!imageId || imageNode?.getFallbackImageSourceURL(imageId)) return;

  imageNode?.saveImageFallback({ imageId }, dataURL);
  imageNode?.cacheImageFallbackURL({ imageId }, dataURL);
};

export const ImagesLibrary = () => {
  const viewportRef = React.useRef<HTMLDivElement>(null);

  const [root, setRoot] = React.useState<Element | null>(null);

  const instance = useWeave((state) => state.instance);
  const appState = useWeave((state) => state.appState);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const imageStoreRef = React.useRef(new Map<string, any>());
  // IDs of images for which a delete request is in-flight.
  // The image stays in the list with a visual overlay until the server
  // confirms deletion and the refetch removes it from the store.
  const [pendingDeletions, setPendingDeletions] = React.useState(
    new Set<string>(),
  );
  const [forceRender, setForceRender] = React.useState(0);

  const [selectedImages, setSelectedImages] = React.useState<ImageEntity[]>([]);
  // const [images, setImages] = React.useState<ImageEntity[]>([]);

  const { session } = useGetSession();

  const clientId = useCollaborationRoom((state) => state.clientId);
  const room = useCollaborationRoom((state) => state.room);
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const workloadsEnabled = useCollaborationRoom(
    (state) => state.features.workloads,
  );
  const aiChatEnabled = useIAChat((state) => state.enabled);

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
      const toastId = toast.loading("Removing image backgrounds…");
      return { toastId };
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSettled: (_, __, ___, context: any) => {
      if (context?.toastId) {
        toast.dismiss(context.toastId);
      }
    },
    onError() {
      toast.error("Couldn't remove the image backgrounds. Try again.");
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
      const toastId = toast.loading("Deleting images…");
      setPendingDeletions((prev) => new Set([...prev, imageId]));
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
        setPendingDeletions((prev) => {
          const next = new Set(prev);
          next.delete(context.imageId);
          return next;
        });
      }
      toast.error("Couldn't delete the template. Try again.");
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

  const query = useInfiniteQuery({
    queryKey: ["getImages", room],
    queryFn: async ({ pageParam }) => {
      if (!workloadsEnabled) {
        return [];
      }
      if (!room) {
        return [];
      }
      if (workloadsEnabled) {
        return await getImagesV2(
          room ?? "",
          pageParam as number,
          IMAGES_LIMIT,
          true,
        );
      }
      return await getImages(room ?? "", IMAGES_LIMIT, pageParam as string);
    },
    initialPageParam: workloadsEnabled ? 0 : "",
    getNextPageParam: (lastPage, allPages) => {
      if (!workloadsEnabled) {
        return lastPage.continuationToken;
      }
      const loadedSoFar = allPages.reduce(
        (sum, page) => sum + page.items.length,
        0,
      );
      if (loadedSoFar < lastPage.total) {
        return loadedSoFar; // next offset
      }
      return undefined; // no more pages
    },
    refetchOnWindowFocus: false,
    enabled: sidebarActive === "images",
  });

  React.useEffect(() => {
    if (!query.data) return;

    const store = imageStoreRef.current;
    const nextIds = new Set<string>();
    let changed = false;

    for (const page of query.data.pages) {
      for (const img of page.items) {
        const imageId = img.imageId;

        nextIds.add(imageId);

        const existing = store.get(imageId);

        // ADD
        if (!existing) {
          store.set(imageId, img);
          changed = true;
          continue;
        }

        // UPDATE (only if something changed)
        if (existing.status !== img.status) {
          store.set(imageId, img);
          changed = true;
        }
      }
    }

    // REMOVE — deferred until all pages are fetched to prevent intermediate
    // flicker caused by useInfiniteQuery updating query.data page-by-page.
    if (!query.isFetching) {
      for (const id of store.keys()) {
        if (!nextIds.has(id)) {
          store.delete(id);
          changed = true;
        }
      }
    }

    // Only re-render the list when the store actually changed.
    if (changed) {
      setForceRender((v) => v + 1);
    }
  }, [query.data, query.isFetching]);

  const appImages = React.useMemo(() => {
    function extractImages(
      images: WeaveStateElement[],
      node: WeaveStateElement,
    ) {
      if (
        ["image", "image-with-title"].includes(node.props?.nodeType ?? "") &&
        node.props.imageId
      ) {
        images.push(node);
      }
      if (node.props && node.props.children) {
        for (const child of node.props.children) {
          extractImages(images, child);
        }
      }
    }

    const mainStateProps: WeaveElementAttributes = appState.weave
      .props as WeaveElementAttributes;

    const mainStateChildren: WeaveStateElement[] | undefined =
      mainStateProps?.children;
    const mainLayerElement: WeaveStateElement | undefined =
      mainStateChildren?.find((child: WeaveStateElement) => {
        return child.key === "mainLayer";
      });

    const images: WeaveStateElement[] = [];

    if (typeof mainLayerElement === "undefined") {
      return images;
    }

    extractImages(images, mainLayerElement);

    return images;
  }, [appState]);

  // React.useEffect(() => {
  //   if (!query.data) return;
  //   setImages((prev: ImageEntity[]) =>
  //     (query.data?.pages.flatMap((page) => page.items) ?? []).map(
  //       (newItem: ImageEntity) =>
  //         prev.find(
  //           (oldItem) =>
  //             oldItem.imageId === newItem.imageId &&
  //             oldItem.updatedAt === newItem.updatedAt,
  //         ) || newItem,xw
  //     ),
  //   );
  // }, [query.data]);

  // without the versions, so the count is of what the library lists
  const originalsCount = useQuery({
    queryKey: ["getImages", room, "originals"],
    queryFn: async () => await getImagesV2(room ?? "", 0, 1),
    refetchOnWindowFocus: false,
    enabled: workloadsEnabled && !!room && sidebarActive === "images",
  });

  const usage = React.useMemo(() => getImageUsage(appImages), [appImages]);

  const allImages = React.useMemo(() => {
    const unsortedImages = [...Array.from(imageStoreRef.current.values())];
    const sortedImages = unsortedImages.toSorted((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return sortedImages;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceRender]);

  const imagesToRender = React.useMemo(
    () => listedImages(allImages, usage),
    [allImages, usage],
  );

  const imagesTotalCount =
    (originalsCount.data?.total ?? 0) +
    imagesToRender.filter((image) => image.parentImageId).length;

  // with nothing listed there is nothing to scroll, so ask for more
  const { hasNextPage, isFetching, fetchNextPage } = query;
  React.useEffect(() => {
    if (imagesToRender.length === 0 && hasNextPage && !isFetching) {
      fetchNextPage();
    }
  }, [imagesToRender.length, hasNextPage, isFetching, fetchNextPage]);

  React.useEffect(() => {
    if (viewportRef.current && !query.isFetching) {
      setRoot(viewportRef.current);
    }
  }, [workloadsEnabled, imagesToRender, query.isFetching]);

  const ref = useOnInView(
    (inView) => {
      if (inView) {
        query.fetchNextPage();
      }
    },
    {
      threshold: 0.1,
      rootMargin: "0px",
      root,
      skip: !root,
      trackVisibility: true,
      delay: 500,
    },
  );

  const realSelectedImages = React.useMemo(() => {
    return selectedImages.filter((image) => imagesToRender.includes(image));
  }, [selectedImages, imagesToRender]);

  const handleCheckNone = React.useCallback(() => {
    setSelectedImages([]);
  }, []);

  const selectableImages = React.useMemo(
    () =>
      imagesToRender.filter(
        (image) =>
          ["completed"].includes(image.status) && image.removalJobId === null,
      ).length,
    [imagesToRender],
  );

  const handleCheckAll = React.useCallback(() => {
    const newSelectedImages = [];

    for (const image of imagesToRender) {
      if (["completed"].includes(image.status) && image.removalJobId === null) {
        newSelectedImages.push(image);
      }
    }

    setSelectedImages(newSelectedImages);
  }, [imagesToRender, appImages]);

  const handleCheckboxChange = React.useCallback(
    (checked: boolean, image: ImageEntity) => {
      let newSelectedImages = [...selectedImages];
      if (checked) {
        newSelectedImages.push(image);
      } else {
        newSelectedImages = newSelectedImages.filter(
          (actImage) => actImage !== image,
        );
      }
      const unique = [...new Set(newSelectedImages)];
      setSelectedImages(unique);
    },
    [selectedImages],
  );

  if (!instance) {
    return null;
  }

  // if (sidebarActive !== SIDEBAR_ELEMENTS.images) {
  //   return null;
  // }

  return (
    <div
      className={cn("w-full h-full flex flex-col", {
        ["hidden pointer-events-none"]:
          sidebarActive !== SIDEBAR_ELEMENTS.images,
        ["flex pointer-events-auto"]: sidebarActive === SIDEBAR_ELEMENTS.images,
      })}
    >
      <SidebarHeader
        actions={
          <>
            <>
              <ImagesLibraryActions
                images={imagesToRender}
                appImages={appImages}
                selectedImages={selectedImages}
                setSelectedImages={setSelectedImages}
                onOptimisticDelete={(imageId) => {
                  setPendingDeletions((prev) => new Set([...prev, imageId]));
                }}
                onRollbackDelete={(imageId) => {
                  setPendingDeletions((prev) => {
                    const next = new Set(prev);
                    next.delete(imageId);
                    return next;
                  });
                }}
              />
              <SelectAllToggle
                selected={realSelectedImages.length}
                total={selectableImages}
                onSelectAll={handleCheckAll}
                onClear={handleCheckNone}
              />
            </>
          </>
        }
      >
        <SidebarSelector title="Images" />
      </SidebarHeader>
      {workloadsEnabled && (
        <>
          {imagesToRender.length === 0 && (
            <div className="w-full py-[32px] px-[24px] flex flex-col justify-center items-center text-sm text-center font-inter font-light">
              <b className="font-normal text-sm">No images</b>
              <span className="text-xs">
                {aiChatEnabled ? (
                  <>
                    Add an image to the room, or
                    <br />
                    generate one from a prompt.
                  </>
                ) : (
                  "Add an image to the room."
                )}
              </span>
            </div>
          )}
          {imagesToRender.length > 0 && (
            <ScrollArea.Root className="w-full flex-1 min-h-0 overflow-hidden">
              <ScrollArea.Viewport className="h-full" ref={viewportRef}>
                <div
                  className="w-full weaveDraggable p-0"
                  onDragStart={async (e) => {
                    if (!instance) {
                      return;
                    }

                    if (selectedImages.length > 1) {
                      const imagesTool = instance.getActionHandler(
                        WEAVE_IMAGES_TOOL_ACTION_NAME,
                      ) as WeaveImagesToolAction | undefined;

                      if (!imagesTool) {
                        return;
                      }

                      const images: WeaveImagesURL[] = [];

                      for (const image of selectedImages) {
                        const imageSize = {
                          width: image.width ?? 0,
                          height: image.height ?? 0,
                        };
                        const imageDom = document.getElementById(image.imageId);

                        if (!imageDom) {
                          continue;
                        }

                        const apiEndpoint = import.meta.env
                          .VITE_API_V2_ENDPOINT;

                        const imageURL = `${apiEndpoint}/weavejs/rooms/${image.roomId}/images/${image.imageId}`;

                        images.push({
                          url: imageURL,
                          width: imageSize.width,
                          height: imageSize.height,
                          imageId: image.imageId,
                        });
                      }

                      imagesTool.setDragAndDropProperties({
                        imagesURL: images,
                      });
                      return;
                    }

                    if (e.target instanceof HTMLImageElement) {
                      const imageTool = instance.getActionHandler(
                        WEAVE_IMAGE_TOOL_ACTION_NAME,
                      ) as WeaveImageToolAction | undefined;

                      if (!imageTool) {
                        return;
                      }

                      if (
                        !e.target.dataset.imageUrl ||
                        !e.target.dataset.imageFallback
                      ) {
                        return;
                      }

                      showThumbnailWhileLoading(
                        instance,
                        e.target.dataset.imageId,
                        e.target.dataset.imageFallback,
                      );

                      imageTool.setDragAndDropProperties({
                        imageURL: {
                          url: e.target.dataset.imageUrl,
                          width: e.target.naturalWidth,
                          height: e.target.naturalHeight,
                        },
                        imageId: e.target.dataset.imageId,
                      });
                    }
                  }}
                >
                  {/* CSS columns keeps all items in one parent so React reconciles
                      by key — no remounting when items are added/removed. */}
                  <div
                    className="w-full min-h-[calc(100%)]"
                    style={{ columns: 2, columnGap: "1px" }}
                  >
                    {imagesToRender.map((image) => {
                      const appImage = appImages.find(
                        (appImage) => appImage.props.imageId === image.imageId,
                      );

                      const isChecked = realSelectedImages.includes(image);

                      let imageComponent = (
                        <UploadedImage selected={isChecked} image={image} />
                      );

                      if (
                        [
                          "negate-image",
                          "flip-image",
                          "grayscale-image",
                          "background-removal",
                          "image-generation",
                          "image-edition",
                          "image-adjustment",
                        ].includes(image.operation)
                      ) {
                        imageComponent = (
                          <GeneratedImage selected={isChecked} image={image} />
                        );
                      }

                      return (
                        <div
                          key={image.imageId}
                          className={cn(
                            "w-full",
                            pendingDeletions.has(image.imageId) &&
                              "pointer-events-none",
                          )}
                          style={{ breakInside: "avoid", marginBottom: "1px" }}
                          onClick={() => {
                            if (!(
                              ["pending", "working"].includes(image.status) ||
                              (image.removalJobId !== null &&
                                image.removalStatus !== null &&
                                ["pending", "working"].includes(
                                  image.removalStatus,
                                ))
                            )) {
                              handleCheckboxChange(!isChecked, image);
                            }
                          }}
                        >
                          <div className="group relative w-full">
                            {imageComponent}
                            {pendingDeletions.has(image.imageId) && (
                              <div className="pulseOverlay" />
                            )}
                            {["completed"].includes(image.status) &&
                              image.removalJobId === null && (
                                <div className="absolute top-[8px] left-[8px] z-20">
                                  <Checkbox
                                    aria-label="Select image"
                                    className="bg-white rounded-none cursor-pointer"
                                    value={image.imageId}
                                    checked={isChecked}
                                    onCheckedChange={(checked: boolean) => {
                                      handleCheckboxChange(checked, image);
                                    }}
                                  />
                                </div>
                              )}
                            {!pendingDeletions.has(image.imageId) && (
                              <TileActions>
                                {["completed"].includes(image.status) && (
                                  <TileAction
                                    label="Remove background"
                                    onClick={() =>
                                      handleRemoveBackground(image)
                                    }
                                  >
                                    <BrushCleaning />
                                  </TileAction>
                                )}
                                <TileAction
                                  label={
                                    isImageProtected(image.imageId, usage)
                                      ? "In use, it cannot be deleted"
                                      : "Delete"
                                  }
                                  danger
                                  disabled={isImageProtected(
                                    image.imageId,
                                    usage,
                                  )}
                                  onClick={() => handleDeleteImage(image)}
                                >
                                  <Trash2 />
                                </TileAction>
                              </TileActions>
                            )}
                            {typeof appImage !== "undefined" && (
                              <div className="absolute right-0 bottom-0 hidden group-hover:flex gap-1 justify-start items-end p-2">
                                <Badge
                                  className="px-1 font-inter tabular-nums rounded font-inter text-[11px]"
                                  variant="default"
                                >
                                  In use
                                </Badge>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {!query.isFetching &&
                  !query.isFetchingNextPage &&
                  query.hasNextPage && (
                    <div
                      ref={(el) => {
                        ref(el);
                      }}
                      className="w-full h-[1px]"
                    />
                  )}
                {query.isFetchingNextPage && (
                  <p className="font-inter text-xs text-center py-4">
                    loading more...
                  </p>
                )}
              </ScrollArea.Viewport>

              <ScrollArea.Scrollbar orientation="vertical" />
            </ScrollArea.Root>
          )}
        </>
      )}
      {realSelectedImages.length === 0 && imagesToRender.length > 0 && (
        <PanelCountFooter
          count={Math.max(imagesTotalCount, imagesToRender.length)}
          singular="image"
          plural="images"
        />
      )}
      {realSelectedImages.length > 0 && (
        <PanelCountFooter
          count={realSelectedImages.length}
          of={selectableImages}
          singular="selected"
          plural="selected"
        />
      )}
    </div>
  );
};
