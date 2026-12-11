// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createStrokeNode } from "@/lib/pens-eraser/stroke-node";
import Konva from "konva";
import { STICKY_NOTE_ENABLED } from "@/lib/sticky-note";
import { formatDistanceToNow } from "date-fns";
import {
  WeaveStageNode,
  WeaveLayerNode,
  WeaveGroupNode,
  WeaveRectangleNode,
  WeaveEllipseNode,
  WeaveStickyNoteNode,
  WeaveTextV2Node,
  WeaveImageNode,
  WeaveStarNode,
  WeaveLineNode,
  WeaveRegularPolygonNode,
  WeaveFrameNode,
  WeaveStrokeSingleNode,
  WeaveCommentNode,
  WeaveVideoNode,
  WeaveMeasureNode,
  WeaveConnectorNode,
  WeaveCommentNodeCreateAction,
  WeaveCommentNodeViewAction,
  WeavePolygonNode,
  WEAVE_COMMENT_STATUS,
} from "@inditextech/weave-sdk";
import type { WeaveTextProperties } from "@inditextech/weave-sdk";
import {
  DeepPartial,
  WeaveElementAttributes,
  WeaveElementInstance,
} from "@inditextech/weave-types";
import { PantoneNode } from "@/components/nodes/pantone/pantone";
import { ColorTokenNode } from "@/components/nodes/color-token/color-token";
import { ImageTemplateNode } from "@/components/nodes/image-template/image-template";
import { ImageWithTitleNode } from "@/components/nodes/image-with-title/image-with-title";
import { WEAVE_TRANSFORMER_ANCHORS } from "@inditextech/weave-types";
import {
  createCommentDOM,
  viewCommentDOM,
} from "../../room-components/comment/comment-dom";
import { getInitials } from "./../users";
import { ThreadEntity } from "../../room-components/hooks/types";
import { BACKGROUND_COLOR } from "@/store/store";

const ENABLED_RESOURCES = false;

export const NODES = (
  getCachedImageFallback: (imageId: string) => string | undefined,
  addImageFallback: (imageId: string, dataURL: string) => Promise<void>,
) => [
  new WeaveStageNode(),
  new WeaveLayerNode(),
  new WeaveGroupNode(),
  new WeaveRectangleNode({ config: { label: { engine: "native" } } }),
  new WeaveEllipseNode({ config: { label: { engine: "native" } } }),
  ...(STICKY_NOTE_ENABLED
    ? [new WeaveStickyNoteNode({ config: { label: { engine: "native" } } })]
    : []),
  new WeaveLineNode(),
  createStrokeNode(),
  new WeaveStrokeSingleNode(),
  new WeaveTextV2Node({
    config: {
      outline: {
        enabled: true,
        color: BACKGROUND_COLOR.GRAY,
        width: 2,
      },
      // TODO(weave-sdk): `link` isn't in the published @inditextech/weave-sdk
      // types yet (feature only lives in the aliased local dev build via
      // DEV_WEAVEJS_REPO_PATH). The intersection below can be dropped once a
      // weave-sdk release ships `WeaveTextLinkProperties` on this type.
      link: {
        defaultColor: "#1155ccff",
        hoverColor: "#3d7be0ff",
      },
      sizeWarning: { threshold: 200_000 },
      edition: {
        outline: { padding: 0 },
        // Keeps the caret clear of the app UI (toolbars/sidebars) when the
        // stage pans to follow it while editing. Tune to the actual UI.
        // Top is raised to clear the floating text toolbar.
        followPadding: { top: 160, right: 120, bottom: 140, left: 120 },
      },
      richText: { enabled: false, indentStep: 1.5 },
    } as DeepPartial<WeaveTextProperties> & {
      link: { defaultColor: string; hoverColor: string };
      sizeWarning: { threshold: number };
      edition: {
        outline: { padding: number };
        followPadding: {
          top: number;
          right: number;
          bottom: number;
          left: number;
        };
      };
      richText: { enabled: boolean; indentStep: number };
    },
  }),
  new WeaveImageNode({
    config: {
      style: {
        cursor: {
          loading: "url(/cursors/cloud-sync.svg) 16 16, wait",
        },
      },
      performance: {
        cache: {
          enabled: false,
          // pixelRatio: 2,
        },
      },
      transform: {
        enabledAnchors: [
          WEAVE_TRANSFORMER_ANCHORS.TOP_LEFT,
          WEAVE_TRANSFORMER_ANCHORS.TOP_RIGHT,
          WEAVE_TRANSFORMER_ANCHORS.BOTTOM_LEFT,
          WEAVE_TRANSFORMER_ANCHORS.BOTTOM_RIGHT,
        ],
        keepRatio: true,
      },
      imageFallback: {
        enabled: true,
        getId: (props: WeaveElementAttributes) => {
          return props.imageId as string;
        },
        getDataURL: (imageFallbackId: string) => {
          const cachedImageFallback = getCachedImageFallback(imageFallbackId);
          return cachedImageFallback ?? "";
        },
        onPersist: (params: WeaveElementAttributes, dataURL: string) => {
          addImageFallback(params.imageId as string, dataURL);
        },
      },
      urlTransformer: (
        url: string,
        //node?: Konva.Node
      ) => {
        if (!ENABLED_RESOURCES) {
          return url;
        }

        // let resourceId: string | null = null;
        // let resource = null;

        // if (node?.getAttrs().resourceId) {
        //   resourceId = node.getAttrs().resourceId;
        //   resource = resources.find((res) => res.resourceId === resourceId);
        // }

        // if (resource) {
        //   return resource.downloadUrl;
        // }

        return url;
      },
      onDblClick: (instance: WeaveImageNode, node: Konva.Group) => {
        if (node.getParent()?.getAttrs()?.nodeType !== "image-with-title") {
          instance.triggerCrop(node, { cmdCtrl: { triggered: false } });
        }
      },
    },
  }),
  new WeaveStarNode(),
  new WeaveRegularPolygonNode(),
  new WeaveFrameNode({
    config: {
      fontFamily: "'Inter', sans-serif",
      fontStyle: "normal",
      fontSize: 14,
      borderWidth: 1,
      borderColor: "#757575",
      fontColor: "#757575",
      titleMargin: 5,
      transform: {
        rotateEnabled: false,
        resizeEnabled: false,
        enabledAnchors: [] as string[],
      },
    },
  }),
  new WeaveCommentNode<ThreadEntity>({
    config: {
      style: {
        // The popup's header (or its input) is centred on the 40px pin.
        creating: { paddingX: 12, paddingY: -3 },
        viewing: { paddingX: 12, paddingY: -3 },
        contracted: {
          userName: {
            fontFamily: "'Inter', sans-serif",
          },
        },
        expanded: {
          userName: {
            fontFamily: "'Inter', sans-serif",
          },
          date: {
            fontFamily: "'Inter', sans-serif",
          },
          content: {
            fontFamily: "'Inter', sans-serif",
          },
        },
      },
      model: {
        getDate: (comment: ThreadEntity) => {
          return (comment.updatedAt as unknown as string) ?? "";
        },
        getId: (comment: ThreadEntity) => {
          return comment.threadId;
        },
        getUserId: (comment: ThreadEntity) => {
          return comment.userMetadata.name;
        },
        getStatus: (comment: ThreadEntity) => {
          return comment.status;
        },
        getUserShortName: (comment: ThreadEntity) => {
          return getInitials(comment.userMetadata.name);
        },
        getUserFullName: (comment: ThreadEntity) => {
          return comment.userMetadata.name;
        },
        getUserImage: (comment: ThreadEntity) => {
          return comment.userMetadata.image || undefined;
        },
        canUserDrag: () => {
          return true;
        },
        getContent: (comment: ThreadEntity) => {
          return comment.content;
        },
        setMarkResolved: (comment: ThreadEntity) => {
          return { ...comment, status: WEAVE_COMMENT_STATUS.RESOLVED };
        },
        setContent: (comment: ThreadEntity, content: string) => {
          return { ...comment, content };
        },
      },
      formatDate: (date: string) => {
        return formatDistanceToNow(new Date(date).toISOString(), {
          addSuffix: true,
        });
      },
      createComment: async (
        ele: HTMLDivElement,
        node: WeaveElementInstance,
        finish: (
          node: WeaveElementInstance,
          content: string,
          action: WeaveCommentNodeCreateAction,
        ) => void,
      ) => {
        createCommentDOM({ ele, node, finish });
      },
      viewComment: async (
        ele: HTMLDivElement,
        node: WeaveElementInstance,
        finish: (
          node: WeaveElementInstance,
          content: string,
          action: WeaveCommentNodeViewAction,
        ) => void,
      ) => {
        viewCommentDOM({ ele, node, finish });
      },
    },
  }),
  new WeaveVideoNode({
    config: {
      style: {
        track: {
          resetOnEnd: true,
          onlyOnHover: false,
        },
      },
    },
  }),
  new WeaveConnectorNode(),
  new WeaveMeasureNode(),
  new ColorTokenNode(),
  new ImageTemplateNode(),
  new PantoneNode(),
  new ImageWithTitleNode(),
  new WeavePolygonNode({ config: { label: { engine: "native" } } }),
];
