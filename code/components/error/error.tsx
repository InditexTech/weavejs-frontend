// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { prose } from "@/components/legal/prose";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import { getError } from "./errors";

/** The page of an error, in the type and the white of the other pages: what happened, and the way out. */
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
    <ShowcaseShell contentClassName="overflow-y-auto">
      <div className="px-8 pb-8">
        <div
          role="alert"
          className={`flex w-full max-w-[720px] flex-col gap-8 ${PAGE_TITLE_TOP}`}
        >
          <h1 className={`${PAGE_TITLE} text-balance`}>{title}</h1>
          <div className="[&>:first-child]:!mt-0">
            <p className={`${prose.p} max-w-[560px]`}>{description}</p>
            {code && (
              <p className="mt-1 font-mono text-[13px] text-[#757575]">
                {code}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              className="h-10 cursor-pointer rounded-none px-5 font-inter text-sm font-light tracking-wide"
              onClick={() => navigate({ to: href })}
            >
              {action}
            </Button>
            {canRetry && (
              <Button
                variant="outline"
                className="h-10 cursor-pointer rounded-none px-5 font-inter text-sm font-light tracking-wide"
                onClick={() => window.location.reload()}
              >
                Try again
              </Button>
            )}
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
};
