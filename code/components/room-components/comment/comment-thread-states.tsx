// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

/** What a thread shows before there is a thread: loading, an error, or nothing there any more. */
export const CommentThreadLoading = () => (
  <div className="w-full p-3" aria-busy="true">
    <div className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-[10px]">
      <Skeleton className="size-[32px] rounded-full" />
      <div className="flex flex-col gap-2 pt-1">
        <Skeleton className="h-[10px] w-[46%]" />
        <Skeleton className="h-[10px] w-full" />
        <Skeleton className="h-[10px] w-full" />
      </div>
    </div>
  </div>
);

export const CommentThreadLoadError = ({
  onRetry,
}: Readonly<{ onRetry: () => void }>) => (
  <div role="alert" className="w-full p-3 flex flex-col gap-1 items-start">
    <span className="text-sm">Couldn&apos;t load this comment</span>
    <span className="text-xs text-[#595959]">
      Check your connection and try again.
    </span>
    <button
      type="button"
      className="text-xs text-[#1a1aff] cursor-pointer hover:underline"
      onClick={onRetry}
    >
      Try again
    </button>
  </div>
);

export const CommentThreadMissing = ({
  children,
}: Readonly<{ children?: React.ReactNode }>) => (
  <output className="w-full p-3 flex flex-col gap-1 items-start">
    <span className="text-sm">This comment no longer exists</span>
    {children ?? (
      <span className="text-xs text-[#595959]">
        It was deleted by someone else.
      </span>
    )}
  </output>
);
