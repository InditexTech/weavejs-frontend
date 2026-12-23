// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  ImageUp,
  Images as ImagesIcon,
  LoaderCircle,
  MessageSquare,
  Plus,
} from "lucide-react";
import { MeasuresIcon } from "@/components/icons/measures-icon";
import { useWeave } from "@inditextech/weave-react";
import {
  WEAVE_INSTANCE_STATUS,
  WEAVE_STORE_CONNECTION_STATUS,
} from "@inditextech/weave-types";
import { Toaster } from "@/components/ui/sonner";
import { useCollaborationRoom } from "@/store/store";
import { useLoadRoom } from "@/components/room-components/hooks/use-load-room";
import { ROOM_LEFT_WIDTH, ROOM_RAIL_WIDTH } from "@/lib/room-layout";
import { RailNav, type RailTab } from "@/components/room/rail-nav";
import { SidebarHeader } from "@/components/room-components/sidebar-header";
import {
  RoomLoadingScreen,
  ROOM_LOADER_LEAVE_MS,
  ROOM_LOADER_MIN_MS,
} from "@/components/room-components/room-loader/room-loading-screen";
import {
  RoomUnavailable,
  reasonOf,
} from "@/components/room-components/room-loader/room-unavailable";
import { HelpDrawer } from "@/components/room-components/help/help-drawer";
import { STANDALONE_HELP_CATEGORIES } from "./shortcuts-data";
import { DeleteRoomDialog } from "@/components/room-components/overlay/delete-room";
import { cn } from "@/lib/utils";
import useHandleRouteParams from "../../hooks/use-handle-route-params";
import { useStandaloneUseCase } from "../../store/store";
import { ImageCanvas } from "../image-canvas/image-canvas";
import { Comments } from "../comment/comments";
import { Measures } from "../measure/measures";
import { RoomExportSection } from "@/components/room/room.export-section";
import { SaveButton, UnitsSection, useUnitsConfig } from "./units-section";
import { ZoomToolbar as RoomZoomToolbar } from "@/components/room-components/toolbars/zoom.toolbar";
import { ConnectedUsers } from "@/components/room-components/connected-users";
import { InputText } from "@/components/room-components/inputs/input-text";
import { InputNumber } from "@/components/room-components/inputs/input-number";
import { ShowcaseUserMenu } from "@/components/showcase/showcase.user-menu";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { Menu } from "./../page/menu";
import {
  imageUrl,
  useStandaloneImages,
} from "../../hooks/use-standalone-images";
import { ImagesPanel } from "./images-panel";
import { useImageHotkeys } from "../../hooks/use-image-hotkeys";
import { UploadImage } from "../upload-image";
import { useUploadStandaloneImage } from "../../hooks/use-standalone-images";
import { Button } from "@/components/ui/button";
import { HeaderAction } from "@/components/room-components/header-action";
import {
  StandaloneNodeProperties,
  useNodePropertiesTarget,
  useStandaloneNodePropertiesSync,
} from "./node-properties-panel";

type Tab = "images" | "comments" | "measures";

const TABS: Record<Tab, RailTab> = {
  images: { id: "images", label: "Images", icon: <ImagesIcon /> },
  comments: { id: "comments", label: "Comments", icon: <MessageSquare /> },
  measures: { id: "measures", label: "Measures", icon: <MeasuresIcon /> },
};

/** The tabs that go together, with a thin line between one group and the next. */
const GROUPS: RailTab[][] = [[TABS.images], [TABS.comments, TABS.measures]];

/** The old image slides out this long; the same as `.image-switch-out` in globals.css. */
const IMAGE_OUT_MS = 140;
/** The new image slides in this long; the same as `.image-switch-in` in globals.css. */
const IMAGE_IN_MS = 280;

/** The steps of a change of image, in the order that they happen. */
const IMAGE_STEPS = [
  "Leaving the image",
  "Downloading the image",
  "Connecting",
  "Syncing",
] as const;

/** The image must stay ready this long before the loader leaves. */
const ROOM_LOADER_STABLE_MS = 350;

/** The card of a change of image is seen at least this long. */
const IMAGE_CARD_MIN_MS = 700;

const LEFT_WIDTH = ROOM_LEFT_WIDTH;
const RIGHT_WIDTH = 300;

/**
 * One image of a standalone room, laid out as a room is: the strip of tabs, the
 * panel of the tab that is open, the canvas, and the sidebar of the image at
 * the right. It has the loader of the rooms, and the same screens for what
 * cannot be opened.
 */
export const StandaloneImagePage = () => {
  useHandleRouteParams();
  useLoadRoom();
  const { unit, setUnit, canSave, save } = useUnitsConfig();
  const setExporting = useStandaloneUseCase((state) => state.setExporting);

  const { imageId } = useParams({ strict: false }) as { imageId?: string };

  const roomId = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const roomInfoLoading = useCollaborationRoom(
    (state) => state.roomInfo.loading,
  );
  const roomInfoError = useCollaborationRoom((state) => state.roomInfo.error);

  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const managingWidth = useStandaloneUseCase((state) => state.managing.width);
  const managingHeight = useStandaloneUseCase((state) => state.managing.height);
  const instanceLoading = useStandaloneUseCase(
    (state) => state.instanceLoading,
  );
  const sidebarActive = useStandaloneUseCase((state) => state.sidebar.active);
  const setSidebarActive = useStandaloneUseCase(
    (state) => state.setSidebarActive,
  );
  const setManagingImageId = useStandaloneUseCase(
    (state) => state.setManagingImageId,
  );
  const setManagingImageSize = useStandaloneUseCase(
    (state) => state.setManagingImageSize,
  );
  const setCommentsShow = useStandaloneUseCase(
    (state) => state.setCommentsShow,
  );

  const instance = useWeave((state) => state.instance);
  const { open: propertiesOpen } = useNodePropertiesTarget();
  useStandaloneNodePropertiesSync();
  useImageHotkeys();

  const status = useWeave((state) => state.status);
  const roomLoaded = useWeave((state) => state.room.loaded);

  const { session } = useGetSession();
  const navigate = useNavigate();
  const { images, isFetched } = useStandaloneImages();
  const uploadFile = useUploadStandaloneImage();
  const imageUploading = useStandaloneUseCase(
    (state) => state.images.uploading,
  );
  const setShowSelectFileImage = useStandaloneUseCase(
    (state) => state.setShowSelectFileImage,
  );
  const [missing, setMissing] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);

  // a room with no images has nothing to open: it asks for the first one
  const empty = !imageId && isFetched && images.length === 0;

  const tab: Tab = sidebarActive ?? "images";
  const position = imageId ? images.indexOf(imageId) : -1;
  const name =
    position >= 0
      ? `Image ${position + 1}`
      : (imageId ?? roomInfo?.room?.name ?? "");

  const roomName = roomInfo?.room?.name ?? "";

  React.useEffect(() => {
    document.title = `${name || "Image"} | ${roomInfo?.room?.name ?? "Standalone"} | Weave.js`;
  }, [name, roomInfo]);

  // a room opens on its first image, as it opens on its first page
  React.useEffect(() => {
    if (imageId || !roomId || !isFetched || images.length === 0) return;
    navigate({
      to: "/use-cases/design-review/$instanceId/{-$imageId}",
      params: { instanceId: roomId, imageId: images[0] },
      replace: true,
    });
  }, [imageId, roomId, isFetched, images, navigate]);

  // it opens on the images, as a room opens on its pages
  React.useEffect(() => {
    setSidebarActive(null);
  }, [setSidebarActive]);

  // the image of the address is the one that is managed, once its size is known
  React.useEffect(() => {
    if (!roomId || !imageId) return;
    setMissing(false);
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      setManagingImageSize(img.width, img.height);
      setManagingImageId(imageId);
      setCommentsShow(true);
    };
    img.onerror = () => {
      if (!cancelled) setMissing(true);
    };
    img.src = imageUrl(roomId, imageId);
    return () => {
      cancelled = true;
    };
  }, [
    roomId,
    imageId,
    setManagingImageId,
    setManagingImageSize,
    setCommentsShow,
  ]);

  // the image that is shown goes with the page, not with each change of image
  React.useEffect(() => {
    return () => setManagingImageId(null);
  }, [setManagingImageId]);

  // what the loader says, and when it is time to leave it
  const imageReady =
    !!imageId && managingImageId === imageId && !instanceLoading;

  // the selection tool is the one active when an image opens or changes
  React.useEffect(() => {
    if (
      instance &&
      imageReady &&
      status === WEAVE_INSTANCE_STATUS.RUNNING &&
      roomLoaded
    ) {
      // after the canvas has fitted the image, which leaves another tool in use
      const timeout = window.setTimeout(
        () => instance.triggerAction("selectionTool"),
        400,
      );
      return () => window.clearTimeout(timeout);
    }
  }, [instance, imageId, imageReady, status, roomLoaded]);
  const ready =
    !!roomInfo &&
    (empty ||
      (imageReady && status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded));

  const step = roomInfoLoading
    ? "loading room definition"
    : !isFetched || !imageId
      ? "loading room images"
      : !imageReady
        ? "loading room content"
        : status === WEAVE_INSTANCE_STATUS.CONNECTING_TO_ROOM
          ? "connecting to room"
          : status === WEAVE_INSTANCE_STATUS.LOADING_ROOM
            ? "loading room"
            : ready
              ? "room loaded"
              : "starting";

  // The loader is seen for a while even when the image is quick to load, so that
  // its animation plays whole.
  const enteredAt = React.useRef(Date.now());
  const [leaving, setLeaving] = React.useState(false);
  const [removed, setRemoved] = React.useState(false);

  // Ready must hold for a moment: the first render of an image is ready for an
  // instant, before the canvas has started to fetch, and leaving then would show
  // the card of the change right after the loader.
  React.useEffect(() => {
    if (leaving || !ready) return;
    const remaining = Math.max(
      ROOM_LOADER_STABLE_MS,
      ROOM_LOADER_MIN_MS - (Date.now() - enteredAt.current),
    );
    const timeout = setTimeout(() => {
      setLeaving(true);
    }, remaining);
    return () => clearTimeout(timeout);
  }, [ready, leaving]);

  React.useEffect(() => {
    if (!leaving) return;
    const timeout = setTimeout(() => setRemoved(true), ROOM_LOADER_LEAVE_MS);
    return () => clearTimeout(timeout);
  }, [leaving]);

  // The image changes, as a page of a room does: the one that is left slides out, a
  // card shows what is going on, and the new one slides in from the side it is on.
  const roomReady =
    imageReady && status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded;
  // a dip of the connection on the image that is already open is not a change of image
  const [settledImageId, setSettledImageId] = React.useState<string | null>(
    null,
  );
  // Ready must hold for a moment: right after the canvas of a new image mounts,
  // the stale state reads as ready for an instant, and settling then would
  // skip the card. The card is also seen for a minimum time.
  const imageChangedAt = React.useRef(Date.now());
  React.useEffect(() => {
    imageChangedAt.current = Date.now();
  }, [imageId]);
  React.useEffect(() => {
    if (!roomReady || !imageId) return;
    const remaining = Math.max(
      ROOM_LOADER_STABLE_MS,
      IMAGE_CARD_MIN_MS - (Date.now() - imageChangedAt.current),
    );
    const timeout = window.setTimeout(
      () => setSettledImageId(imageId),
      remaining,
    );
    return () => window.clearTimeout(timeout);
  }, [roomReady, imageId]);
  const settled = !!imageId && settledImageId === imageId;
  const switching = removed && !!imageId && !roomReady && !settled && !missing;
  // panels stay in place but disabled until the image is ready
  const busy = !!imageId && !roomReady && !settled;

  const previousPosition = React.useRef(position >= 0 ? position : 0);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  React.useEffect(() => {
    if (position < 0) return;
    if (position !== previousPosition.current) {
      setDirection(position > previousPosition.current ? 1 : -1);
      previousPosition.current = position;
    }
  }, [position]);

  const [phase, setPhase] = React.useState<"idle" | "out" | "wait" | "in">(
    "idle",
  );
  const [cardShown, setCardShown] = React.useState(false);
  React.useEffect(() => {
    if (switching) {
      setPhase("out");
      // an image that comes at once never shows the card
      const timeout = window.setTimeout(() => {
        setPhase((current) => (current === "out" ? "wait" : current));
        setCardShown(true);
      }, IMAGE_OUT_MS);
      return () => window.clearTimeout(timeout);
    }
    setPhase((current) => (current === "idle" ? current : "in"));
  }, [switching]);
  React.useEffect(() => {
    if (phase !== "in") return;
    const timeout = window.setTimeout(() => {
      setPhase("idle");
      setCardShown(false);
    }, IMAGE_IN_MS);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  // the step it is on; it only moves forward during one change
  const weaveConnection = useWeave((state) => state.connection.status);
  const reachedStep = React.useRef(0);
  if (phase === "idle" || phase === "out") {
    reachedStep.current = 0;
  }
  let imageStep = 0;
  if (imageId && (managingImageId !== imageId || instanceLoading)) {
    imageStep = 1;
  }
  if (
    managingImageId === imageId &&
    !instanceLoading &&
    (status === WEAVE_INSTANCE_STATUS.CONNECTING_TO_ROOM ||
      status === WEAVE_INSTANCE_STATUS.LOADING_FONTS ||
      weaveConnection === WEAVE_STORE_CONNECTION_STATUS.CONNECTING)
  ) {
    imageStep = 2;
  }
  if (
    managingImageId === imageId &&
    !instanceLoading &&
    status === WEAVE_INSTANCE_STATUS.LOADING_ROOM
  ) {
    imageStep = 3;
  }
  reachedStep.current = Math.max(reachedStep.current, imageStep);
  const currentStep = reachedStep.current;

  if (roomInfoError && !roomInfo) {
    return (
      <RoomUnavailable
        reason={reasonOf(roomInfoError.cause)}
        roomId={roomId}
        backTo="/use-cases/design-review"
        backLabel="Back to rooms"
      />
    );
  }

  if (missing) {
    return (
      <RoomUnavailable
        reason="missing"
        roomId={imageId}
        title="This image doesn't exist"
        body="It may have been deleted, or the address may be wrong."
        backTo="/use-cases/design-review"
        backLabel="Back to rooms"
      />
    );
  }

  return (
    <>
      <div className="relative flex h-dvh w-full overflow-hidden bg-white">
        <aside
          data-room-ui=""
          style={{ width: ROOM_RAIL_WIDTH }}
          className="shrink-0 border-r-[0.5px] border-r-[#c9c9c9] bg-white"
        >
          <RailNav
            menu={<Menu />}
            status={
              session?.user ? (
                <div className="mb-[8px]">
                  <ShowcaseUserMenu user={session.user} compact nameOnly />
                </div>
              ) : undefined
            }
            groups={GROUPS}
            current={tab}
            enabled={imageReady}
            onChoose={(id) =>
              setSidebarActive(id === "images" ? null : (id as Tab as never))
            }
          />
        </aside>
        <aside
          data-room-ui=""
          aria-label={TABS[tab].label}
          style={{ width: LEFT_WIDTH }}
          className={cn(
            "flex shrink-0 flex-col border-r-[0.5px] border-r-[#c9c9c9] bg-white",
            { ["pointer-events-none select-none opacity-50"]: busy },
          )}
          {...(busy ? ({ inert: "" } as object) : {})}
        >
          {tab === "images" && (
            <>
              <SidebarHeader
                actions={
                  <HeaderAction
                    ariaLabel="Add image"
                    label="Add image"
                    disabled={imageUploading}
                    icon={<Plus />}
                    onClick={() => setShowSelectFileImage(true)}
                  />
                }
              >
                Images
              </SidebarHeader>
              <div className="min-h-0 flex-1">
                <ImagesPanel current={imageId} />
              </div>
            </>
          )}
          {tab === "comments" && <Comments />}
          {tab === "measures" && <Measures />}
        </aside>
        <main
          style={{ "--page-dir": direction } as React.CSSProperties}
          className={cn(
            "relative min-w-0 flex-1 overflow-hidden bg-[#d6d6d6]",
            {
              ["image-switch-out"]: phase === "out",
              ["image-switch-hold"]: phase === "wait",
              ["image-switch-in"]: phase === "in",
            },
          )}
        >
          {managingImageId && <ImageCanvas key={managingImageId} />}
          {switching && (
            // nothing can be touched while the image changes, but nothing is covered either
            <div className="absolute inset-0 z-[11] pointer-events-auto" />
          )}
          {cardShown && imageId && (
            <div
              role="status"
              aria-live="polite"
              style={{ "--page-dir": direction } as React.CSSProperties}
              className={cn(
                "pointer-events-none absolute inset-0 z-[12] flex flex-col items-center justify-center px-8 text-center font-inter text-[#1a1a1a]",
                phase === "in" ? "page-card-out" : "page-card-in",
              )}
            >
              <div className="room-thumb-shimmer relative mb-4 aspect-[16/10] w-[200px] overflow-hidden border-[0.5px] border-[#c9c9c9] shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
                <img
                  src={imageUrl(roomId ?? "", imageId)}
                  alt=""
                  className="absolute inset-0 h-full w-full bg-white object-cover"
                />
              </div>
              <p className="mb-2 text-sm font-medium text-[#4d4d4d]">
                {position >= 0 && images.length > 0
                  ? `Image ${position + 1} of ${images.length}`
                  : "Changing image"}
              </p>
              <h3 className="line-clamp-2 max-w-[min(40rem,100%)] break-words text-[28px] font-normal leading-[1.15] tracking-[-0.01em] sm:text-[34px]">
                {name}
              </h3>
              <p className="mt-4 flex items-center gap-2.5 text-sm text-[#404040]">
                <span aria-hidden="true" className="flex gap-1.5">
                  {IMAGE_STEPS.map((stepName, index) => (
                    <span
                      key={stepName}
                      className={cn(
                        "block size-2 rounded-full border border-[#1a1a1a]",
                        index < currentStep && "bg-[#1a1a1a]",
                        index === currentStep &&
                          "page-step-dot border-[#b36f00] bg-[#b36f00]",
                      )}
                    />
                  ))}
                </span>
                {IMAGE_STEPS[currentStep]}…
              </p>
            </div>
          )}
          {empty && (
            <div
              role="region"
              aria-label="Upload the first image"
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (!file) return;
                if (
                  ["image/png", "image/jpeg", "image/webp"].includes(file.type)
                ) {
                  uploadFile(file);
                } else {
                  toast.error(
                    "That file isn't supported. Use PNG, JPEG or WebP.",
                  );
                }
              }}
              className={cn(
                "room-fade-in m-8 flex h-[calc(100%-4rem)] flex-col items-center justify-center gap-6 border border-dashed transition-colors duration-150",
                dragging
                  ? "border-black bg-[#f5f5f5]"
                  : "border-[#c9c9c9] bg-transparent",
              )}
            >
              <div className="flex flex-col items-center gap-2 text-[#757575]">
                <ImageUp size={48} strokeWidth={1} />
                <p className="font-light text-lg">
                  Drop an image here, or choose one to start the review
                </p>
                <p className="text-xs">PNG, JPEG or WebP</p>
              </div>
              <Button
                className="h-[40px] cursor-pointer rounded-none px-5 font-light uppercase tracking-wider"
                onClick={() => setShowSelectFileImage(true)}
              >
                Upload image
              </Button>
            </div>
          )}
          {imageUploading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-white/90">
              <LoaderCircle
                strokeWidth={1}
                size={48}
                className="animate-spin"
              />
              <div className="font-light text-lg text-[#757575]">
                Uploading image
              </div>
            </div>
          )}
        </main>
        <aside
          data-room-ui=""
          aria-label="Image"
          style={{ width: RIGHT_WIDTH }}
          className={cn(
            "flex shrink-0 flex-col border-l-[0.5px] border-l-[#c9c9c9] bg-white",
            { ["pointer-events-none select-none"]: busy },
          )}
          {...(busy ? ({ inert: "" } as object) : {})}
        >
          <div className="shrink-0 flex flex-col gap-2 border-b border-[#e5e5e5] px-[12px] py-[8px]">
            <div className="flex items-center justify-between gap-3">
              <div className="min-h-[28px] min-w-0 flex items-center gap-2">
                <ConnectedUsers />
              </div>
              <div className="flex items-center gap-2">
                <RoomZoomToolbar
                  alwaysVisible
                  disabled={busy}
                  fitImageId={managingImageId}
                />
                <SaveButton canSave={canSave && !busy} onSave={save} />
              </div>
            </div>
          </div>
          <div
            className={cn("flex min-h-0 flex-1 flex-col", {
              ["opacity-50"]: busy,
            })}
          >
            {propertiesOpen && !busy ? (
              <StandaloneNodeProperties
                busy={busy}
                onExportingChange={setExporting}
              />
            ) : (
              <>
                <SidebarHeader>Image</SidebarHeader>
                <div className="flex flex-col gap-2 px-[12px] py-[8px]">
                  <InputText label="Name" value={name} readOnly />
                  <div className="grid grid-cols-2 gap-2">
                    <InputNumber
                      label="W"
                      suffix=" px"
                      value={managingWidth ?? undefined}
                      disabled
                    />
                    <InputNumber
                      label="H"
                      suffix=" px"
                      value={managingHeight ?? undefined}
                      disabled
                    />
                  </div>
                  <InputText label="Image ID" value={imageId ?? ""} readOnly />
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto border-t border-[#e5e5e5] divide-y divide-[#e5e5e5]">
                  <UnitsSection unit={unit} onChange={setUnit} />
                  <RoomExportSection
                    pdf={false}
                    alwaysVisible
                    nodeId={managingImageId}
                    disabled={busy}
                    onExportingChange={setExporting}
                  />
                </div>
              </>
            )}
          </div>
        </aside>
        {!removed && (
          <div className="absolute inset-0 z-[101]">
            <RoomLoadingScreen name={roomName} step={step} leaving={leaving} />
          </div>
        )}
      </div>
      <UploadImage />
      <DeleteRoomDialog />
      <HelpDrawer categories={STANDALONE_HELP_CATEGORIES} />
      <Toaster />
    </>
  );
};
