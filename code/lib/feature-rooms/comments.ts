// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_COMMENT_STATUS,
  WeaveCommentNode,
  WeaveCommentToolAction,
  WeaveCommentsRendererPlugin,
  WeaveEllipseNode,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import type { WeaveUser } from "@inditextech/weave-types";
import {
  COMMENT_CHANGED,
  createComment,
  viewComment,
  type CommentThread,
} from "@/components/features/feature-room/comment-popup";
import { getContrastTextColor, stringToColor } from "@/lib/utils";
import {
  baseNodes,
  basePlugins,
  buildPrompt,
  ellipseSeed,
  rectSeed,
} from "./common";
import type { FeatureRoomDefinition } from "./types";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Comments: a note pinned to a place of the canvas. The conversation is kept in the pin, and nowhere else. */
export const COMMENTS_ROOM: FeatureRoomDefinition = {
  id: "comment",
  useCase: "Give feedback on a design",
  brief:
    "A comment is a pin on the canvas with what you wrote. Pick the tool, click where the remark belongs and write it. Click the pin later to read it, resolve it or delete it. Here a comment lives in the page and is gone with it.",
  fonts: true,
  steps: [
    {
      id: "tool",
      title: "Pick the comment tool",
      hint: "Press C, or use the speech bubble of the dock.",
      event: "onActiveActionChange",
      matches: (payload) => payload === "commentTool",
    },
    {
      id: "write",
      title: "Pin a comment",
      hint: "Click on a shape, write what you think and press Comment.",
      event: "onCommentCreate",
    },
    {
      id: "read",
      title: "Open it",
      hint: "Press S and click the pin to read the comment again.",
      event: "onCommentView",
    },
  ],
  seed: [
    rectSeed("work-a", 280, 220, 200, 130, "blue"),
    ellipseSeed("work-b", 540, 240, 150, 150, "yellow"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    {
      action: "commentTool",
      label: "Comment",
      key: "C",
      icon: "MessageSquare",
    },
  ],
  // the comments are kept here: the plugin draws a pin for each one, and the box tells what became of it
  onInstance: (instance) => {
    const threads: (CommentThread & { x: number; y: number })[] = [];
    const draw = () =>
      instance
        .getPlugin<WeaveCommentsRendererPlugin<CommentThread>>(
          "commentsRenderer",
        )
        ?.setComments([...threads]);
    const onCreate = ({
      node,
      position,
      content,
    }: {
      node: { getAttrs: () => { commentModel?: CommentThread } };
      position: { x: number; y: number };
      content: string;
    }) => {
      const model = node.getAttrs().commentModel;
      if (!model) return;
      threads.push({ ...model, content, x: position.x, y: position.y });
      draw();
    };
    const onChanged = (event: Event) => {
      const { action, threadId } = (
        event as CustomEvent<{ action: string; threadId: string }>
      ).detail;
      const index = threads.findIndex((thread) => thread.threadId === threadId);
      if (index === -1) return;
      if (action === "delete") threads.splice(index, 1);
      if (action === "markResolved") threads[index].status = "resolved";
      draw();
    };
    instance.addEventListener("onCommentCreate", onCreate);
    window.addEventListener(COMMENT_CHANGED, onChanged);
    return () => {
      instance.removeEventListener("onCommentCreate", onCreate);
      window.removeEventListener(COMMENT_CHANGED, onChanged);
    };
  },
  instance: {
    nodes: ["comment", "rectangle", "ellipse"],
    tools: ["commentTool", "selectionTool"],
    plugins: [
      "commentsRenderer",
      "nodesSelection",
      "stageZoom",
      "stagePanning",
    ],
  },
  prompt: buildPrompt(
    "Comments",
    [
      "Nodes: register new WeaveCommentNode<Thread>({ config }) from @inditextech/weave-sdk. A comment is a node, a pin with the thread in its props. The config has: style (fonts of the pin and its box), model (functions that read a Thread: getId, getDate, getUserId, getUserFullName, getUserShortName, getStatus, getContent, canUserDrag, and setContent and setMarkResolved, which return the changed thread), formatDate, and two functions that draw the boxes: createComment(element, node, finish) and viewComment(element, node, finish).",
      'The boxes are yours: render a form into the element that is given (a textarea, with a Comment and a Cancel button) and call finish(node, content, "create") or finish(node, "", "close"). To show a comment, render its content from node.getAttrs().commentModel and call finish(node, "", "markResolved"), "delete" or "close".',
      'Tool: register new WeaveCommentToolAction({ config: { model: { getCreateModel: () => ({ threadId, userMetadata: user, status: "pending", createdAt, updatedAt }) }, getUser, getUserBackgroundColor, getUserForegroundColor, style: { cursor: { add: "crosshair", block: "not-allowed" } } } }), named commentTool. Trigger it with instance.triggerAction("commentTool") and click where the comment goes.',
      "Plugin: register WeaveCommentsRendererPlugin with { config: { model: { getId, getPosition, getUser, getStatus }, getUser, getUserBackgroundColor, getUserForegroundColor } }. It draws a pin for each comment of the list you give it with plugin.setComments(comments), where each comment has a position ({ x, y }). Keep that list yourself: when onCommentCreate fires, with { node, position, content }, add the thread (node.getAttrs().commentModel, with the content and the position) and call setComments again; do the same when a comment is resolved or deleted.",
      "If comments must outlive the page, send the thread to your server when the event onCommentCreate fires, and load them back to the nodes when the room opens.",
      "To react, listen to onCommentCreate, onCommentView and onCommentFinishCreate on the instance.",
    ],
    "I can pin a comment, read it again, resolve it and delete it",
  ),
  create: ({ user }) => ({
    nodes: [
      ...baseNodes(),
      new WeaveRectangleNode(),
      new WeaveEllipseNode(),
      new WeaveCommentNode<CommentThread>({
        config: {
          style: {
            contracted: {
              userName: { fontFamily: "'Inter', sans-serif" },
            },
            expanded: {
              userName: { fontFamily: "'Inter', sans-serif" },
              date: { fontFamily: "'Inter', sans-serif" },
              content: { fontFamily: "'Inter', sans-serif" },
            },
          },
          model: {
            getDate: (comment) => comment.updatedAt ?? "",
            getId: (comment) => comment.threadId,
            getUserId: (comment) => comment.userMetadata?.name ?? "",
            getStatus: (comment) => comment.status,
            getUserShortName: (comment) =>
              initials(comment.userMetadata?.name ?? ""),
            getUserFullName: (comment) => comment.userMetadata?.name ?? "",
            canUserDrag: () => true,
            getContent: (comment) => comment.content,
            setMarkResolved: (comment) => ({
              ...comment,
              status: WEAVE_COMMENT_STATUS.RESOLVED,
            }),
            setContent: (comment, content) => ({ ...comment, content }),
          },
          formatDate: (date: string) => new Date(date).toLocaleString(),
          createComment,
          viewComment,
        },
      }),
    ],
    actions: [
      new WeaveMoveToolAction(),
      new WeaveSelectionToolAction(),
      new WeaveCommentToolAction({
        config: {
          style: {
            cursor: {
              add: "url(/cursors/message-square-plus.svg) 0 20, crosshair",
              block: "url(/cursors/message-square-off.svg) 0 20, not-allowed",
            },
          },
          model: {
            getCreateModel: () => {
              const now = new Date().toISOString();
              return {
                threadId: crypto.randomUUID(),
                userMetadata: user,
                status: "pending",
                createdAt: now,
                updatedAt: now,
              } as Partial<CommentThread>;
            },
          },
          getUser: () => user,
          getUserBackgroundColor: (other: WeaveUser) =>
            stringToColor(other?.name ?? "#000000"),
          getUserForegroundColor: (other: WeaveUser) =>
            getContrastTextColor(stringToColor(other?.name ?? "#ffffff")),
        },
      }),
    ],
    plugins: [
      ...basePlugins(),
      new WeaveCommentsRendererPlugin<CommentThread & { x: number; y: number }>(
        {
          config: {
            model: {
              getId: (comment) => comment.threadId,
              getPosition: (comment) => ({ x: comment.x, y: comment.y }),
              getUser: (comment) => comment.userMetadata as WeaveUser,
              getStatus: (comment) => comment.status,
            },
            getUser: () => user,
            getUserBackgroundColor: (other: WeaveUser) =>
              stringToColor(other?.name ?? "#000000"),
            getUserForegroundColor: (other: WeaveUser) =>
              getContrastTextColor(stringToColor(other?.name ?? "#ffffff")),
          },
        },
      ),
    ],
  }),
};
