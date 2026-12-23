// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import ReactDOM from "react-dom/client";
import type { WeaveElementInstance } from "@inditextech/weave-types";

/** The shape of a comment of this room: it lives in the node, and nowhere else. */
export type CommentThread = {
  threadId: string;
  content: string;
  status: "pending" | "resolved";
  userMetadata: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
};

type Finish<Action extends string> = (
  node: WeaveElementInstance,
  content: string,
  action: Action,
) => void;

let root: ReactDOM.Root | null = null;

const unmount = () => {
  root?.unmount();
  root = null;
};

const BUTTON =
  "h-[28px] cursor-pointer px-3 font-inter text-xs transition-colors motion-reduce:transition-none";

const Frame = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <div
    onPointerDown={(event) => event.stopPropagation()}
    className="pointer-events-auto w-[260px] cursor-default border-[0.5px] border-[#c9c9c9] bg-white p-3 font-inter text-sm font-light text-[#1a1a1a] shadow-surface"
  >
    {children}
  </div>
);

const Creating = ({
  node,
  finish,
}: Readonly<{
  node: WeaveElementInstance;
  finish: Finish<"create" | "close">;
}>) => {
  const [content, setContent] = React.useState("");

  return (
    <Frame>
      <textarea
        autoFocus
        aria-label="Comment"
        placeholder="Write a comment"
        value={content}
        rows={3}
        onChange={(event) => setContent(event.target.value)}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Escape") finish(node, "", "close");
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            content.trim() !== ""
          ) {
            event.preventDefault();
            finish(node, content.trim(), "create");
          }
        }}
        className="w-full resize-none border-[0.5px] border-[#c9c9c9] bg-white p-2 font-inter text-sm font-light outline-none focus:border-[#1a1a1a]"
      />
      <div className="mt-2 flex justify-end gap-1">
        <button
          type="button"
          onClick={() => finish(node, "", "close")}
          className={`${BUTTON} bg-[#f5f5f5] hover:bg-[#e5e5e5]`}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={content.trim() === ""}
          onClick={() => finish(node, content.trim(), "create")}
          className={`${BUTTON} bg-[#1a1a1a] text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40`}
        >
          Comment
        </button>
      </div>
    </Frame>
  );
};

const Viewing = ({
  node,
  finish,
}: Readonly<{
  node: WeaveElementInstance;
  finish: Finish<"markResolved" | "delete" | "close">;
}>) => {
  const thread = node.getAttrs().commentModel as CommentThread | undefined;
  const resolved = thread?.status === "resolved";

  return (
    <Frame>
      <p className="mb-1 text-xs text-[#757575]">
        {thread?.userMetadata.name}
        {resolved && " · resolved"}
      </p>
      <p className="whitespace-pre-wrap break-words">{thread?.content}</p>
      <div className="mt-3 flex justify-end gap-1">
        <button
          type="button"
          onClick={() => finish(node, "", "delete")}
          className={`${BUTTON} bg-[#f5f5f5] hover:bg-[#e5e5e5]`}
        >
          Delete
        </button>
        {!resolved && (
          <button
            type="button"
            onClick={() => finish(node, "", "markResolved")}
            className={`${BUTTON} bg-[#f5f5f5] hover:bg-[#e5e5e5]`}
          >
            Resolve
          </button>
        )}
        <button
          type="button"
          onClick={() => finish(node, "", "close")}
          className={`${BUTTON} bg-[#1a1a1a] text-white hover:bg-black`}
        >
          Close
        </button>
      </div>
    </Frame>
  );
};

/** Opens the box where a new comment is written, in the element the node gives. */
export const createComment = async (
  element: HTMLDivElement,
  node: WeaveElementInstance,
  finish: Finish<"create" | "close">,
) => {
  unmount();
  root = ReactDOM.createRoot(element);
  root.render(
    <Creating
      node={node}
      finish={(...args) => {
        unmount();
        finish(...args);
      }}
    />,
  );
};

/** What the box that shows a comment tells the page, so the list of comments follows. */
export const COMMENT_CHANGED = "feature-comment-changed";

/** Opens the box that shows a comment, with what can be done to it. */
export const viewComment = async (
  element: HTMLDivElement,
  node: WeaveElementInstance,
  finish: Finish<"markResolved" | "delete" | "close">,
) => {
  unmount();
  root = ReactDOM.createRoot(element);
  root.render(
    <Viewing
      node={node}
      finish={(...args) => {
        unmount();
        const [changed, , action] = args;
        window.dispatchEvent(
          new CustomEvent(COMMENT_CHANGED, {
            detail: {
              action,
              threadId: (changed.getAttrs().commentModel as CommentThread)
                ?.threadId,
            },
          }),
        );
        finish(...args);
      }}
    />,
  );
};
