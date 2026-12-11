// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";

const CLAMP_LINES = 8;
const CLAMP_CHARS = 360;

type CommentTextProps = {
  text?: string | null;
  /** Clamp long text to a few lines with "Show more". */
  collapsible?: boolean;
  className?: string;
};

/** The text of a comment or a reply: wraps long words, follows its own direction, keeps line breaks. */
export const CommentText = ({
  text,
  collapsible = false,
  className,
}: Readonly<CommentTextProps>) => {
  const [expanded, setExpanded] = React.useState(false);

  const value = text ?? "";

  if (value.trim() === "") {
    return (
      <div
        className={cn(
          "font-inter text-sm leading-[22px] font-light text-[#595959]",
          className,
        )}
      >
        No text
      </div>
    );
  }

  const long =
    collapsible &&
    (value.length > CLAMP_CHARS || value.split("\n").length > CLAMP_LINES - 2);

  return (
    <div className="w-full min-w-0">
      <div
        dir="auto"
        className={cn(
          "font-inter text-sm leading-[22px] font-light text-left text-[#1a1a1a] whitespace-pre-wrap [overflow-wrap:anywhere] [unicode-bidi:plaintext]",
          long && !expanded && "line-clamp-[8]",
          className,
        )}
      >
        {value}
      </div>
      {long && (
        <button
          type="button"
          className="mt-[2px] text-xs text-[#1a1aff] cursor-pointer hover:underline"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
};
