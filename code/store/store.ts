// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import Konva from "konva";
import { Vector2d } from "konva/lib/types";
import { create } from "zustand";
import { ContextMenuOption } from "@/components/room-components/context-menu";
import { WeaveElementAttributes, WeaveFont } from "@inditextech/weave-types";
import {
  WEAVE_GRID_TYPES,
  WeaveStageGridType,
  WeaveStageGridSpacingMode,
  WEAVE_GRID_DOT_TYPES,
  WeaveStageGridDotType,
  Guide,
} from "@inditextech/weave-sdk";
import { DRAWER_ELEMENTS, SIDEBAR_ELEMENTS } from "@/lib/constants";
import merge from "lodash/merge";
import { TemplateEntity } from "@/components/room-components/templates-library/types";

type PresentationModeState = "idle" | "loading" | "loaded" | "error";

type NodePropertiesAction = "create" | "update" | undefined;

type CommentsStatus = "pending" | "resolved" | "all";

type RoomInfoDataStatus = "idle" | "loading" | "loaded" | "error";
export type RoomDataStatus = "pending" | "success" | "error";

export const BACKGROUND_COLOR = {
  ["WHITE"]: "#FFFFFF",
  ["GRAY"]: "#D6D6D6",
} as const;

export type BackgroundColor =
  (typeof BACKGROUND_COLOR)[keyof typeof BACKGROUND_COLOR];

export type TransformingOperation =
  | "background-removal"
  | "negate-image"
  | "flip-horizontal-image"
  | "flip-vertical-image"
  | "grayscale-image"
  | "image-generation"
  | "image-edition"
  | undefined;

/** The sidebars take their own space, or float over a canvas that fills the room. */
export type LayoutMode = "docked" | "floating";

type FinishUploadCallback = (imageURL: string) => void;

type DrawerKeyKeys = keyof typeof DRAWER_ELEMENTS;
export type DrawerKey = (typeof DRAWER_ELEMENTS)[DrawerKeyKeys];

type SidebarActiveKeys = keyof typeof SIDEBAR_ELEMENTS;
export type SidebarActive = (typeof SIDEBAR_ELEMENTS)[SidebarActiveKeys] | null;

interface CollaborationRoomState {
  afterLoadFit: boolean;
  signingIn: boolean;
  layoutMode: LayoutMode;
  /** Floating, with only the first line of the right sidebar. */
  minimalUi: boolean;
  /** Every bar and panel is out of the way, to leave the canvas alone. */
  uiHidden: boolean;
  /** The image node whose Adjust section has to be scrolled into view. */
  adjustingNodeId: string | null;
  /** Flips and adjustments go to a copy, leaving the image as it is. */
  copyMode: boolean;
  /** The user pressed "Back to rooms": the connection is closed on purpose, and the room must not look disconnected. */
  leavingRoom: boolean;
  showLeftSidebar: boolean;
  showRightSidebar: boolean;
  grid: {
    enabled: boolean;
    type: WeaveStageGridType;
    dots: {
      kind: WeaveStageGridDotType;
    };
    spacingMode: WeaveStageGridSpacingMode;
    size: number;
  };
  backgroundColor: BackgroundColor;
  configuration: {
    open: boolean;
    upscale: {
      enabled: boolean;
      baseWidth: number;
      baseHeight: number;
      multiplier: number;
    };
  };
  referenceArea: {
    size: string;
  };
  measurement: {
    units: string;
    referenceMeasureUnits: number;
    referenceMeasurePixels: number | null;
  };
  features: {
    workloads: boolean;
    threads: boolean;
    indexedDb: boolean;
  };
  fetchConnectionUrl: {
    loading: boolean;
    error: Error | null;
  };
  guides: {
    selected: Guide | null;
  };
  pages: {
    fetching: boolean;
    adding: boolean;
    removing: boolean;
    gridVisible: boolean;
    amount: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    actualPages: any[];
    actualPage: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    actualPageElement: any;
    actualPageId: string | null;
  };
  linkedNode: Konva.Node | null;
  fonts: {
    loaded: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    values: WeaveFont[];
  };
  ui: {
    usersPointers: {
      visible: boolean;
    };
    comments: {
      visible: boolean;
    };
    referenceArea: {
      visible: boolean;
    };
    /** The memory and the other numbers for who builds on Weave.js. */
    diagnostics: {
      visible: boolean;
    };
    rulers: {
      visible: boolean;
    };
    staticGuides: {
      always: boolean;
    };
  };
  presentation: {
    instanceId: string | null;
    visible: boolean;
    loadedPages: number;
    status: PresentationModeState;
    ui: {
      visible: boolean;
    };
  };
  connection: {
    tests: {
      show: boolean;
    };
  };
  brushLab: {
    show: boolean;
  };
  drawer: {
    keyboardShortcuts: {
      visible: boolean;
    };
  };
  sidebar: {
    previouslyActive: SidebarActive;
    active: SidebarActive;
  };
  clientId: string | undefined;
  leaderId: string | null;
  room: string | undefined;
  roomImageFallback: Record<string, string>;
  roomImageFallbackLoaded: boolean;
  roomImageFallbackLoading: boolean;
  roomInfo: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any | undefined;
    error: Error | undefined;
    loading: boolean;
    loaded: boolean;
  };
  status: RoomInfoDataStatus;
  dataStatus: RoomDataStatus;
  contextMenu: {
    show: boolean;
    position: Vector2d;
    options: ContextMenuOption[];
  };
  nodeProperties: {
    action: NodePropertiesAction;
    createProps: WeaveElementAttributes | undefined;
  };
  commBus: {
    connected: boolean;
  };
  rooms: {
    filters: {
      searchText: string;
      status: "all" | "active" | "archived";
    };
    roomId: string | undefined;
    pageId: string | undefined;
    access: {
      visible: boolean;
    };
    join: {
      visible: boolean;
    };
    create: {
      visible: boolean;
    };
    edit: {
      visible: boolean;
    };
    delete: {
      visible: boolean;
    };
    deletePage: {
      visible: boolean;
    };
  };
  export: {
    nodes: string[]; // node ids
    page: {
      image: {
        visible: boolean;
      };
    };
  };
  comments: {
    status: CommentsStatus;
  };
  videos: {
    showSelectFile: boolean;
    uploading: boolean;
  };
  images: {
    adding: boolean;
    showSelectFiles: boolean;
    showSelectFile: boolean;
    transforming: boolean;
    transformingOperation: TransformingOperation;
    cropping: {
      enabled: boolean;
      node: Konva.Node | undefined;
    };
    exporting: boolean;
    uploading: boolean;
    loading: boolean;
    finishUploadCallback: FinishUploadCallback | null;
    removeBackgroundPopup: {
      originNodeId?: string;
      originImage?: string;
      imageId?: string;
      imageURL?: string;
      action: "replace" | "new" | undefined;
      show: boolean;
    };
  };
  frames: {
    export: {
      exporting: boolean;
      visible: boolean;
    };
    images: Record<string, HTMLImageElement>;
    pages: { title: string; nodes: string[] }[];
    count: number | null;
  };
  templates: {
    active: TemplateEntity | null;
  };
  setSigningIn: (newSigningIn: boolean) => void;
  setFetchConnectionUrlLoading: (newLoading: boolean) => void;
  setFetchConnectionUrlError: (
    newFetchConnectionUrlError: Error | null,
  ) => void;
  setClientId: (newClientId: string | undefined) => void;
  setRoom: (newRoom: string | undefined) => void;
  setRoomStatus: (newStatus: RoomInfoDataStatus) => void;
  setRoomDataStatus: (newStatus: RoomDataStatus) => void;
  setContextMenuShow: (newContextMenuShow: boolean) => void;
  setContextMenuPosition: (newContextMenuPosition: Vector2d) => void;
  setContextMenuOptions: (newContextMenuOptions: ContextMenuOption[]) => void;
  setTransformingImage: (
    newTransformingImage: boolean,
    operation?: TransformingOperation,
  ) => void;
  setCroppingImage: (newCroppingImage: boolean) => void;
  setCroppingNode: (newCroppingNode: Konva.Node | undefined) => void;
  setUploadingVideo: (newUploadingVideo: boolean) => void;
  setShowSelectFileVideo: (newShowSelectFileVideo: boolean) => void;
  setAddingImages: (newAddingImages: boolean) => void;
  setUploadingImage: (newUploadingImage: boolean) => void;
  setShowSelectFilesImages: (newShowSelectFilesImages: boolean) => void;
  setShowSelectFileImage: (newShowSelectFileImage: boolean) => void;
  setLoadingImage: (newLoadingImage: boolean) => void;
  setFinishUploadCallbackImage: (
    newFinishUploadCallbackImage: FinishUploadCallback | null,
  ) => void;
  setNodePropertiesAction: (
    newNodePropertiesAction: NodePropertiesAction,
  ) => void;
  setNodePropertiesCreateProps: (
    newNodePropertiesCreateProps: WeaveElementAttributes | undefined,
  ) => void;
  setSidebarActive: (newSidebarActive: SidebarActive) => void;
  setShowDrawer: (drawerKey: DrawerKey, newOpen: boolean) => void;
  setRemoveBackgroundPopupAction: (
    newAction: "replace" | "new" | undefined,
  ) => void;
  setRemoveBackgroundPopupShow: (newShow: boolean) => void;
  setRemoveBackgroundPopupOriginImage: (
    newOriginImage: string | undefined,
  ) => void;
  setRemoveBackgroundPopupOriginNodeId: (
    newOriginNodeId: string | undefined,
  ) => void;
  setRemoveBackgroundPopupImageId: (newImageId: string | undefined) => void;
  setRemoveBackgroundPopupImageURL: (newImageURL: string | undefined) => void;
  setCommBusConnected: (newConnected: boolean) => void;
  setImageExporting: (newExportingImage: boolean) => void;
  setCommentsStatus: (newStatus: CommentsStatus) => void;
  setExportNodes: (newNodes: string[]) => void;
  setExportPageToImageConfigVisible: (newVisible: boolean) => void;
  setFontsLoaded: (newLoaded: boolean) => void;
  setFontsValues: (newValues: { id: string; name: string }[]) => void;
  setConnectionTestsShow: (newShow: boolean) => void;
  setBrushLabShow: (newShow: boolean) => void;
  setBackgroundColor: (newBackgroundColor: BackgroundColor) => void;
  setLinkedNode: (newLinkedNode: Konva.Node | null) => void;
  setConfigurationOpen: (newOpen: boolean) => void;
  setConfiguration: (
    upscale: boolean,
    baseWidth: number,
    baseHeight: number,
    multiplier: number,
  ) => void;
  setMeasurement: (units: string, referenceMeasureUnits: number) => void;
  setReferenceMeasurePixels: (referenceMeasurePixels: number | null) => void;
  setFramesExportVisible: (newVisible: boolean) => void;
  setFramesExporting: (newExporting: boolean) => void;
  setFramesPages: (newPages: { title: string; nodes: string[] }[]) => void;
  setFramesCount: (newCount: number | null) => void;
  setLayoutMode: (layoutMode: LayoutMode) => void;
  setMinimalUi: (minimalUi: boolean) => void;
  setUiHidden: (uiHidden: boolean) => void;
  setAdjustingNodeId: (adjustingNodeId: string | null) => void;
  setCopyMode: (copyMode: boolean) => void;
  setLeavingRoom: (leavingRoom: boolean) => void;
  setShowLeftSidebar: (newShowLeftSidebar: boolean) => void;
  setShowRightSidebar: (newShowRightSidebar: boolean) => void;
  setReferenceAreaSize: (newSize: string) => void;
  setPagesGridVisible: (newVisible: boolean) => void;
  setPagesAmount: (newAmount: number) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setPagesActualPages: (newActualPages: any[]) => void;
  setPagesActualPage: (newActualPage: number) => void;
  setPagesActualPageId: (newActualPageId: string | null) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setPagesActualPageElement: (newActualPageElement: any) => void;
  setRoomsCreateVisible: (newRoom: boolean) => void;
  setRoomsJoinVisible: (newRoom: boolean) => void;
  setRoomsRoomId: (newRoomId: string | undefined) => void;
  setRoomsPageId: (newPageId: string | undefined) => void;
  setRoomsEditVisible: (newRoom: boolean) => void;
  setRoomsDeleteVisible: (newRoom: boolean) => void;
  setRoomsAccessVisible: (newRoom: boolean) => void;
  setRoomsPageDeleteVisible: (newPageDelete: boolean) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setRoomInfoData: (newRoomInfo: any | undefined) => void;
  setRoomInfoLoading: (newLoading: boolean) => void;
  setRoomInfoLoaded: (newLoaded: boolean) => void;
  setRoomInfoError: (newError: Error | undefined) => void;
  setRoomsSearchTextFilter: (newSearchText: string) => void;
  setRoomsStatusFilter: (
    newStatusFilter: "all" | "active" | "archived",
  ) => void;
  setLeaderId: (newLeaderId: string | null) => void;
  setFramesImages: (newImages: Record<string, HTMLImageElement>) => void;
  setPresentationVisible: (newVisible: boolean) => void;
  setPresentationStatus: (newStatus: PresentationModeState) => void;
  setPresentationInstanceId: (newInstanceId: string | null) => void;
  setPresentationPagesStatus: (loadedPages: number) => void;
  setPresentationUiVisible: (newVisible: boolean) => void;
  setGridEnabled: (newEnabled: boolean) => void;
  setGridType: (newType: WeaveStageGridType) => void;
  setGridDotsKind: (newDotsKind: WeaveStageGridDotType) => void;
  setGridSpacingMode: (newMode: WeaveStageGridSpacingMode) => void;
  setGridSize: (newSize: number) => void;
  setUIUsersPointersVisible: (newVisible: boolean) => void;
  setUICommentsVisible: (newVisible: boolean) => void;
  setUIReferenceAreaVisible: (newVisible: boolean) => void;
  setUIDiagnosticsVisible: (newVisible: boolean) => void;
  setUIRulersVisible: (newVisible: boolean) => void;
  setUIStaticGuidesAlways: (always: boolean) => void;
  setSelectedGuide: (newSelectedGuide: Guide | null) => void;
  setActiveTemplate: (newActiveTemplate: TemplateEntity | null) => void;
  setRoomImageFallback: (imageFallback: Record<string, string>) => void;
  setRoomImageFallbackLoaded: (loaded: boolean) => void;
  setRoomImageFallbackLoading: (loading: boolean) => void;
  setAfterLoadFit: (afterLoadFit: boolean) => void;
  setRoomPageFetching: (fetching: boolean) => void;
  setRoomPageAdding: (adding: boolean) => void;
  setRoomPageRemoving: (removing: boolean) => void;
}

export const useCollaborationRoom = create<CollaborationRoomState>()((set) => {
  const defaultConfiguration = {
    open: false,
    upscale: {
      enabled: false,
      baseWidth: 1920,
      baseHeight: 1080,
      multiplier: 1,
    },
  };

  let configurationFromStorage = {};
  if (typeof sessionStorage !== "undefined") {
    try {
      configurationFromStorage = JSON.parse(
        sessionStorage.getItem("weave_ai_configuration") || "{}",
      );
    } catch (ex) {
      console.error("Error parsing configuration from storage", ex);
      configurationFromStorage = {};
    }
  }

  const finalConfiguration = merge(
    defaultConfiguration,
    configurationFromStorage,
  );

  return {
    afterLoadFit: false,
    signingIn: false,
    layoutMode: "docked",
    minimalUi: false,
    uiHidden: false,
    adjustingNodeId: null,
    copyMode: false,
    leavingRoom: false,
    showLeftSidebar: false,
    showRightSidebar: true,
    grid: {
      enabled: false,
      type: WEAVE_GRID_TYPES.DOTS,
      dots: {
        kind: WEAVE_GRID_DOT_TYPES.CIRCLE,
      },
      spacingMode: "adaptive",
      size: 20,
    },
    backgroundColor: BACKGROUND_COLOR.GRAY,
    measurement: {
      units: "cms",
      referenceMeasureUnits: 10,
      referenceMeasurePixels: null,
    },
    referenceArea: {
      size: "4K",
    },
    configuration: finalConfiguration,
    linkedNode: null,
    features: {
      workloads: true,
      threads: true,
      indexedDb: true,
    },
    connection: {
      tests: {
        show: false,
      },
    },
    brushLab: {
      show: false,
    },
    guides: {
      selected: null,
    },
    ui: {
      usersPointers: {
        visible: true,
      },
      comments: {
        visible: true,
      },
      referenceArea: {
        visible: true,
      },
      diagnostics: {
        visible: false,
      },
      rulers: {
        visible: true,
      },
      staticGuides: {
        always: true,
      },
    },
    fetchConnectionUrl: {
      loading: false,
      error: null,
    },
    clientId: undefined,
    leaderId: null,
    room: undefined,
    roomImageFallback: {},
    roomImageFallbackLoaded: false,
    roomImageFallbackLoading: false,
    roomInfo: {
      data: undefined,
      loading: false,
      loaded: false,
      error: undefined,
    },
    status: "idle",
    dataStatus: "pending",
    sidebar: {
      previouslyActive: null,
      active: SIDEBAR_ELEMENTS.nodeProperties,
    },
    fonts: {
      loaded: false,
      values: [],
    },
    drawer: {
      keyboardShortcuts: {
        visible: false,
      },
    },
    pages: {
      fetching: false,
      adding: false,
      removing: false,
      gridVisible: false,
      amount: 0,
      actualPages: [],
      actualPage: 1,
      actualPageElement: null,
      actualPageId: null,
    },
    contextMenu: {
      show: false,
      position: { x: 0, y: 0 },
      options: [],
    },
    nodeProperties: {
      action: undefined,
      visible: false,
      createProps: undefined,
    },
    commBus: {
      connected: false,
    },
    rooms: {
      filters: {
        searchText: "",
        status: "active",
      },
      roomId: undefined,
      pageId: undefined,
      access: {
        visible: false,
      },
      create: {
        visible: false,
      },
      join: {
        visible: false,
      },
      edit: {
        visible: false,
      },
      delete: {
        visible: false,
      },
      deletePage: {
        visible: false,
      },
    },
    export: {
      nodes: [],
      page: {
        image: {
          visible: false,
        },
      },
    },
    videos: {
      showSelectFile: false,
      uploading: false,
    },
    images: {
      adding: false,
      showSelectFiles: false,
      showSelectFile: false,
      transforming: false,
      transformingOperation: undefined,
      cropping: {
        enabled: false,
        node: undefined,
      },
      exporting: false,
      uploading: false,
      loading: false,
      finishUploadCallback: null,
      removeBackgroundPopup: {
        originNodeId: undefined,
        imageId: undefined,
        imageURL: undefined,
        action: undefined,
        show: false,
      },
    },
    frames: {
      export: {
        exporting: false,
        visible: false,
      },
      images: {},
      pages: [],
      count: null,
    },
    presentation: {
      visible: false,
      instanceId: null,
      loadedPages: 0,
      status: "idle",
      ui: {
        visible: true,
      },
    },
    colorToken: {
      library: {
        visible: false,
      },
    },
    comments: {
      status: "pending",
    },
    nodesTree: {
      visible: false,
    },
    templates: {
      active: null,
    },
    setSigningIn: (newSigningIn) =>
      set((state) => ({
        ...state,
        signingIn: newSigningIn,
      })),
    setFetchConnectionUrlLoading: (newLoading) =>
      set((state) => ({
        ...state,
        fetchConnectionUrl: {
          ...state.fetchConnectionUrl,
          loading: newLoading,
        },
      })),
    setFetchConnectionUrlError: (newFetchConnectionUrlError) =>
      set((state) => ({
        ...state,
        fetchConnectionUrl: {
          ...state.fetchConnectionUrl,
          error: newFetchConnectionUrlError,
        },
      })),
    setClientId: (newClientId) =>
      set((state) => ({
        ...state,
        clientId: newClientId,
      })),
    setRoom: (newRoom) => set((state) => ({ ...state, room: newRoom })),
    setRoomStatus: (newStatus) =>
      set((state) => ({
        ...state,
        status: newStatus,
      })),
    setRoomDataStatus: (newStatus) =>
      set((state) => ({
        ...state,
        dataStatus: newStatus,
      })),
    setContextMenuShow: (newContextMenuShow) =>
      set((state) => ({
        ...state,
        contextMenu: { ...state.contextMenu, show: newContextMenuShow },
      })),
    setContextMenuPosition: (newContextMenuPosition) =>
      set((state) => ({
        ...state,
        contextMenu: { ...state.contextMenu, position: newContextMenuPosition },
      })),
    setContextMenuOptions: (newContextMenuOptions) =>
      set((state) => ({
        ...state,
        contextMenu: { ...state.contextMenu, options: newContextMenuOptions },
      })),
    setTransformingImage: (newTransformingImage, operation) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          transforming: newTransformingImage,
          transformingOperation:
            !newTransformingImage && operation ? undefined : operation,
        },
      })),
    setCroppingImage: (newCroppingImage) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          cropping: { ...state.images.cropping, enabled: newCroppingImage },
        },
      })),
    setCroppingNode: (newCroppingNode) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          cropping: { ...state.images.cropping, node: newCroppingNode },
        },
      })),
    setUploadingImage: (newUploadingImage) =>
      set((state) => ({
        ...state,
        images: { ...state.images, uploading: newUploadingImage },
      })),
    setAddingImages: (newAddingImages) =>
      set((state) => ({
        ...state,
        images: { ...state.images, adding: newAddingImages },
      })),
    setShowSelectFileImage: (newShowSelectFileImage) =>
      set((state) => ({
        ...state,
        images: { ...state.images, showSelectFile: newShowSelectFileImage },
      })),
    setShowSelectFilesImages: (newShowSelectFilesImages) =>
      set((state) => ({
        ...state,
        images: { ...state.images, showSelectFiles: newShowSelectFilesImages },
      })),
    setLoadingImage: (newLoadingImage) =>
      set((state) => ({
        ...state,
        images: { ...state.images, loading: newLoadingImage },
      })),
    setFinishUploadCallbackImage: (newFinishUploadCallbackImage) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          finishUploadCallback: newFinishUploadCallbackImage,
        },
      })),
    setUploadingVideo: (newUploadingVideo) =>
      set((state) => ({
        ...state,
        videos: { ...state.videos, uploading: newUploadingVideo },
      })),
    setShowSelectFileVideo: (newShowSelectFileVideo) =>
      set((state) => ({
        ...state,
        videos: { ...state.videos, showSelectFile: newShowSelectFileVideo },
      })),
    setNodePropertiesAction: (newNodePropertiesAction) =>
      set((state) => ({
        ...state,
        nodeProperties: {
          ...state.nodeProperties,
          action: newNodePropertiesAction,
        },
      })),
    setNodePropertiesCreateProps: (newNodePropertiesCreateProps) =>
      set((state) => ({
        ...state,
        nodeProperties: {
          ...state.nodeProperties,
          createProps: newNodePropertiesCreateProps,
        },
      })),
    setSidebarActive: (newSidebarActive) =>
      set((state) => ({
        ...state,
        sidebar: {
          previouslyActive: state.sidebar.active,
          active: newSidebarActive,
        },
      })),
    setShowDrawer: (drawerKey, newOpen) =>
      set((state) => ({
        ...state,
        drawer: {
          ...state.drawer,
          [drawerKey]: {
            ...state.drawer[drawerKey],
            visible: newOpen,
          },
        },
      })),
    setRemoveBackgroundPopupAction: (newAction) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          removeBackgroundPopup: {
            ...state.images.removeBackgroundPopup,
            action: newAction,
          },
        },
      })),
    setRemoveBackgroundPopupShow: (newShow) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          removeBackgroundPopup: {
            ...state.images.removeBackgroundPopup,
            show: newShow,
          },
        },
      })),
    setRemoveBackgroundPopupOriginNodeId: (newOriginNodeId) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          removeBackgroundPopup: {
            ...state.images.removeBackgroundPopup,
            originNodeId: newOriginNodeId,
          },
        },
      })),
    setRemoveBackgroundPopupImageId: (newImageId) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          removeBackgroundPopup: {
            ...state.images.removeBackgroundPopup,
            imageId: newImageId,
          },
        },
      })),
    setRemoveBackgroundPopupImageURL: (newImageURL) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          removeBackgroundPopup: {
            ...state.images.removeBackgroundPopup,
            imageURL: newImageURL,
          },
        },
      })),
    setRemoveBackgroundPopupOriginImage: (newOriginImage) =>
      set((state) => ({
        ...state,
        images: {
          ...state.images,
          removeBackgroundPopup: {
            ...state.images.removeBackgroundPopup,
            originImage: newOriginImage,
          },
        },
      })),
    setCommBusConnected: (newConnected) =>
      set((state) => ({
        ...state,
        commBus: { ...state.commBus, connected: newConnected },
      })),
    setImageExporting(newExportingImage) {
      set((state) => ({
        ...state,
        images: { ...state.images, exporting: newExportingImage },
      }));
    },
    setCommentsStatus: (newStatus: CommentsStatus) =>
      set((state) => ({
        ...state,
        comments: {
          ...state.comments,
          status: newStatus,
        },
      })),
    setExportNodes: (newNodes: string[]) =>
      set((state) => ({
        ...state,
        export: {
          ...state.export,
          nodes: newNodes,
        },
      })),
    setExportPageToImageConfigVisible: (newVisible: boolean) =>
      set((state) => ({
        ...state,
        export: {
          ...state.export,
          page: {
            ...state.export.page,
            image: {
              ...state.export.page.image,
              visible: newVisible,
            },
          },
        },
      })),
    setFontsLoaded: (newLoaded) =>
      set((state) => ({
        ...state,
        fonts: { ...state.fonts, loaded: newLoaded },
      })),
    setFontsValues: (newValues: { id: string; name: string }[]) =>
      set((state) => ({
        ...state,
        fonts: { ...state.fonts, values: newValues },
      })),
    setConnectionTestsShow: (newShow: boolean) =>
      set((state) => ({
        ...state,
        connection: {
          ...state.connection,
          tests: { ...state.connection.tests, show: newShow },
        },
      })),
    setBrushLabShow: (newShow: boolean) =>
      set((state) => ({
        ...state,
        brushLab: { ...state.brushLab, show: newShow },
      })),
    setBackgroundColor: (newBackgroundColor) =>
      set((state) => ({
        ...state,
        backgroundColor: newBackgroundColor,
      })),
    setLinkedNode: (newLinkedNode) =>
      set((state) => ({
        ...state,
        linkedNode: newLinkedNode,
      })),
    setConfigurationOpen: (newOpen: boolean) =>
      set((state) => ({
        ...state,
        configuration: {
          ...state.configuration,
          open: newOpen,
        },
      })),
    setConfiguration: (
      upscale: boolean,
      baseWidth: number,
      baseHeight: number,
      multiplier: number,
    ) =>
      set((state) => ({
        ...state,
        configuration: {
          ...state.configuration,
          upscale: {
            enabled: upscale,
            baseWidth,
            baseHeight,
            multiplier,
          },
        },
      })),
    setMeasurement: (units: string, referenceMeasureUnits: number) =>
      set((state) => ({
        ...state,
        measurement: {
          ...state.measurement,
          units,
          referenceMeasureUnits,
        },
      })),
    setReferenceMeasurePixels: (referenceMeasurePixels: number | null) =>
      set((state) => ({
        ...state,
        measurement: {
          ...state.measurement,
          referenceMeasurePixels,
        },
      })),
    setFramesExportVisible: (newVisible: boolean) =>
      set((state) => ({
        ...state,
        frames: {
          ...state.frames,
          export: {
            ...state.frames.export,
            visible: newVisible,
          },
        },
      })),
    setFramesExporting: (newExporting: boolean) =>
      set((state) => ({
        ...state,
        frames: {
          ...state.frames,
          export: {
            ...state.frames.export,
            exporting: newExporting,
          },
        },
      })),
    setFramesPages: (newPages: { title: string; nodes: string[] }[]) =>
      set((state) => ({
        ...state,
        frames: {
          ...state.frames,
          pages: newPages,
        },
      })),
    setUiHidden: (newUiHidden) =>
      set((state) => ({
        ...state,
        uiHidden: newUiHidden,
      })),
    setAdjustingNodeId: (newAdjustingNodeId) =>
      set((state) => ({
        ...state,
        adjustingNodeId: newAdjustingNodeId,
      })),
    setCopyMode: (newCopyMode) =>
      set((state) => ({
        ...state,
        copyMode: newCopyMode,
      })),
    setLeavingRoom: (newLeavingRoom) =>
      set((state) => ({
        ...state,
        leavingRoom: newLeavingRoom,
      })),
    setLayoutMode: (newLayoutMode) =>
      set((state) => ({
        ...state,
        layoutMode: newLayoutMode,
      })),
    setMinimalUi: (newMinimalUi) =>
      set((state) => ({
        ...state,
        minimalUi: newMinimalUi,
      })),
    setShowLeftSidebar: (newShowSidebar) =>
      set((state) => ({
        ...state,
        showLeftSidebar: newShowSidebar,
      })),
    setShowRightSidebar: (newShowSidebar) =>
      set((state) => ({
        ...state,
        showRightSidebar: newShowSidebar,
      })),
    setReferenceAreaSize: (newSize) =>
      set((state) => ({
        ...state,
        referenceArea: {
          ...state.referenceArea,
          size: newSize,
        },
      })),
    setPagesGridVisible: (newVisible) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          gridVisible: newVisible,
        },
      })),
    setPagesAmount: (newAmount) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          amount: newAmount,
        },
      })),
    setPagesActualPages: (newActualPages) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          actualPages: newActualPages,
        },
      })),
    setPagesActualPage: (newActualPage) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          actualPage: newActualPage,
        },
      })),
    setPagesActualPageId: (newActualPageId) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          actualPageId: newActualPageId,
        },
      })),
    setPagesActualPageElement: (newActualPageElement) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          actualPageElement: newActualPageElement,
        },
      })),
    setRoomsCreateVisible: (newRoom) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          create: {
            visible: newRoom,
          },
        },
      })),
    setRoomsJoinVisible: (newRoom) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          join: {
            visible: newRoom,
          },
        },
      })),
    setRoomsAccessVisible: (newRoom) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          access: {
            visible: newRoom,
          },
        },
      })),
    setRoomsEditVisible: (newRoom) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          edit: {
            ...state.rooms.edit,
            visible: newRoom,
          },
        },
      })),
    setRoomsDeleteVisible: (newRoom) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          delete: {
            ...state.rooms.delete,
            visible: newRoom,
          },
        },
      })),
    setRoomsPageDeleteVisible: (newPageDelete) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          deletePage: {
            ...state.rooms.deletePage,
            visible: newPageDelete,
          },
        },
      })),
    setRoomsRoomId: (newRoomId) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          roomId: newRoomId,
        },
      })),
    setRoomsPageId: (newPageId) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          pageId: newPageId,
        },
      })),
    setRoomInfoData: (newRoomInfo) =>
      set((state) => ({
        ...state,
        roomInfo: {
          ...state.roomInfo,
          data: newRoomInfo,
        },
      })),
    setRoomInfoLoading: (newLoading) =>
      set((state) => ({
        ...state,
        roomInfo: {
          ...state.roomInfo,
          loading: newLoading,
        },
      })),
    setRoomInfoLoaded: (newLoaded) =>
      set((state) => ({
        ...state,
        roomInfo: {
          ...state.roomInfo,
          loaded: newLoaded,
        },
      })),
    setRoomInfoError: (newError) =>
      set((state) => ({
        ...state,
        roomInfo: {
          ...state.roomInfo,
          error: newError,
        },
      })),
    setRoomsSearchTextFilter: (newSearchText) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          filters: {
            ...state.rooms.filters,
            searchText: newSearchText,
          },
        },
      })),
    setRoomsStatusFilter: (newStatusFilter) =>
      set((state) => ({
        ...state,
        rooms: {
          ...state.rooms,
          filters: {
            ...state.rooms.filters,
            status: newStatusFilter,
          },
        },
      })),
    setLeaderId: (newLeaderId) =>
      set((state) => ({
        ...state,
        leaderId: newLeaderId,
      })),
    setFramesImages: (newImages) =>
      set((state) => ({
        ...state,
        frames: {
          ...state.frames,
          images: newImages,
        },
      })),
    setFramesCount: (newCount) =>
      set((state) => ({
        ...state,
        frames: {
          ...state.frames,
          count: newCount,
        },
      })),
    setPresentationVisible: (newVisible) =>
      set((state) => ({
        ...state,
        presentation: {
          ...state.presentation,
          visible: newVisible,
        },
      })),
    setPresentationStatus: (newStatus) =>
      set((state) => ({
        ...state,
        presentation: {
          ...state.presentation,
          status: newStatus,
        },
      })),
    setPresentationInstanceId: (newInstanceId) =>
      set((state) => ({
        ...state,
        presentation: {
          ...state.presentation,
          instanceId: newInstanceId,
        },
      })),
    setPresentationPagesStatus: (loadedPages) =>
      set((state) => ({
        ...state,
        presentation: {
          ...state.presentation,
          loadedPages,
        },
      })),
    setPresentationUiVisible: (newVisible) =>
      set((state) => ({
        ...state,
        presentation: {
          ...state.presentation,
          ui: {
            ...state.presentation.ui,
            visible: newVisible,
          },
        },
      })),
    setGridEnabled: (newEnabled) =>
      set((state) => ({
        ...state,
        grid: {
          ...state.grid,
          enabled: newEnabled,
        },
      })),
    setGridType: (newType) =>
      set((state) => ({
        ...state,
        grid: {
          ...state.grid,
          type: newType,
        },
      })),
    setGridDotsKind(newDotsKind) {
      set((state) => ({
        ...state,
        grid: {
          ...state.grid,
          dots: {
            ...state.grid.dots,
            kind: newDotsKind,
          },
        },
      }));
    },
    setGridSpacingMode: (spacingMode) =>
      set((state) => ({ ...state, grid: { ...state.grid, spacingMode } })),
    setGridSize: (size) =>
      set((state) => ({ ...state, grid: { ...state.grid, size } })),
    setUIUsersPointersVisible: (newVisible) =>
      set((state) => ({
        ...state,
        ui: {
          ...state.ui,
          usersPointers: {
            visible: newVisible,
          },
        },
      })),
    setUICommentsVisible: (newVisible) =>
      set((state) => ({
        ...state,
        ui: {
          ...state.ui,
          comments: {
            visible: newVisible,
          },
        },
      })),
    setUIReferenceAreaVisible: (newVisible) =>
      set((state) => ({
        ...state,
        ui: {
          ...state.ui,
          referenceArea: {
            visible: newVisible,
          },
        },
      })),
    setUIRulersVisible: (newVisible) =>
      set((state) => ({
        ...state,
        ui: {
          ...state.ui,
          rulers: {
            visible: newVisible,
          },
        },
      })),
    setUIStaticGuidesAlways: (always) =>
      set((state) => ({
        ...state,
        ui: {
          ...state.ui,
          staticGuides: {
            always,
          },
        },
      })),
    setUIDiagnosticsVisible: (newVisible) =>
      set((state) => ({
        ...state,
        ui: {
          ...state.ui,
          diagnostics: {
            visible: newVisible,
          },
        },
      })),
    setSelectedGuide: (newSelectedGuide) =>
      set((state) => ({
        ...state,
        guides: {
          ...state.guides,
          selected: newSelectedGuide,
        },
      })),
    setActiveTemplate: (newActiveTemplate) =>
      set((state) => ({
        ...state,
        templates: {
          ...state.templates,
          active: newActiveTemplate,
        },
      })),
    setRoomImageFallback: (imageFallback) =>
      set((state) => ({
        ...state,
        roomImageFallback: imageFallback,
      })),
    setRoomImageFallbackLoaded: (loaded) =>
      set((state) => ({
        ...state,
        roomImageFallbackLoaded: loaded,
      })),
    setRoomImageFallbackLoading: (loading) =>
      set((state) => ({
        ...state,
        roomImageFallbackLoading: loading,
      })),
    setAfterLoadFit: (afterLoadFit) =>
      set((state) => ({
        ...state,
        afterLoadFit: afterLoadFit,
      })),
    setRoomPageFetching: (fetching) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          fetching: fetching,
        },
      })),
    setRoomPageAdding: (adding) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          adding: adding,
        },
      })),
    setRoomPageRemoving: (removing) =>
      set((state) => ({
        ...state,
        pages: {
          ...state.pages,
          removing: removing,
        },
      })),
  };
});
