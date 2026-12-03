// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ExternalLink } from "lucide-react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { prose } from "@/components/legal/prose";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import { PAGE_TITLE } from "@/lib/page-title";
import logoLandscapeSrc from "@/assets/images/logo-landscape.png";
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
    <div className="flex min-h-dvh flex-col bg-white font-inter text-foreground">
      <header className="px-6 py-5">
        <Link
          to="/"
          aria-label="Weave.js showcase, home"
          className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          <img src={logoLandscapeSrc} alt="Weave.js" width={138} height={16} />
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-24">
        <div role="alert" className="flex w-full max-w-[480px] flex-col">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-[#757575]">
            Error
          </p>
          <h1 className={PAGE_TITLE}>{title}</h1>
          <p className={`${prose.p} mt-4 max-w-[440px]`}>{description}</p>
          {code && (
            <p className="mt-1 font-mono text-[13px] text-[#757575]">{code}</p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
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
      </main>
      <footer className="border-t-[0.5px] border-[#c9c9c9] py-4 text-sm">
        <nav
          aria-label="Project links"
          className="flex items-center justify-center gap-4 font-light"
        >
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <ExternalLink size={16} strokeWidth={1} aria-hidden="true" />
            GitHub
          </a>
          <span aria-hidden="true">|</span>
          <a
            href={DOCUMENTATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <ExternalLink size={16} strokeWidth={1} aria-hidden="true" />
            Documentation
          </a>
        </nav>
      </footer>
    </div>
  );
};
