// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Eyebrow,
  UnavailableScreen,
} from "@/components/room-components/room-loader/room-unavailable";
import { getError } from "./errors";

/** The page of an error, as the page of a room that is not there: the same screen and the same way out. */
export const Error = () => {
  const navigate = useNavigate();

  // the rooms send `errorCode`; `error` is the name it had before
  const search: { error?: string; errorCode?: string } = useSearch({
    strict: false,
  });
  const code = search.errorCode ?? search.error ?? "";

  const { title, description, action, href, canRetry } = getError(code);

  React.useEffect(() => {
    document.title = `${title} | Weave.js`;
  }, [title]);

  return (
    <div role="alert" className="h-dvh w-full">
      <UnavailableScreen
        eyebrow={code ? <Eyebrow label="Error" value={code} /> : undefined}
        title={title}
        body={description}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button
            className="h-[40px] cursor-pointer gap-2 rounded-none px-5 font-inter text-sm font-light uppercase tracking-wider"
            onClick={() => navigate({ to: href })}
          >
            <ArrowLeft
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-4"
            />
            {action}
          </Button>
          {canRetry && (
            <Button
              variant="outline"
              className="h-[40px] cursor-pointer rounded-none px-5 font-inter text-sm font-light uppercase tracking-wider"
              onClick={() =>
                window.history.length > 1
                  ? window.history.back()
                  : window.location.reload()
              }
            >
              Try again
            </Button>
          )}
        </div>
      </UnavailableScreen>
    </div>
  );
};
