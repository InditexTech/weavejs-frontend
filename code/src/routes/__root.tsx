// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import "./globals.css";
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import React from "react";
import {
  hasPreviewCandidate,
  resolvePreviewAccess,
} from "../../lib/coming-soon-preview-browser";
import { activeGate, isAllowedPath } from "../../lib/coming-soon";
import { VIEWPORT_CONTENT } from "../../lib/viewport";
import { getRequestOrigin } from "../../lib/request-origin";
import { socialMeta } from "../../lib/social-meta";
import { getAppEnv } from "../../lib/onetrust";
import { OneTrustScripts } from "@/components/consent/onetrust-scripts";
import { ComingSoonPage } from "@/components/coming-soon/coming-soon-page";
import { DownPage } from "@/components/down/down-page";
import { NotFound } from "@/components/not-found/not-found";
import { SignOverlay } from "@/components/sign-overlay/sign-overlay";
import { IntroVideo } from "@/components/onboarding/intro-video";
import { LegalGate } from "@/components/legal/legal-gate";
import { SIDEBAR_BOOT_SCRIPT } from "@/store/sidebar";

const SITE_TITLE = "Weave.js";
const SITE_DESCRIPTION =
  "Weave.js, an open source library to build collaborative visual canvas applications.";

export const Route = createRootRoute({
  loader: async () => ({
    origin:
      typeof window === "undefined"
        ? await getRequestOrigin()
        : window.location.origin,
  }),
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: VIEWPORT_CONTENT,
      },
      { title: SITE_TITLE },
      {
        name: "description",
        content: SITE_DESCRIPTION,
      },
      ...(loaderData
        ? socialMeta({
            origin: loaderData.origin,
            title: SITE_TITLE,
            description: SITE_DESCRIPTION,
          })
        : []),
      ...(activeGate()
        ? [{ name: "robots", content: "noindex, nofollow" }]
        : []),
    ],
    links: [
      {
        rel: "icon",
        href: "/favicon.ico",
      },
    ],
  }),
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  const { pathname } = useLocation();
  const gate = activeGate();
  const gated = gate !== null && !isAllowedPath(pathname);
  // "idle": SSR + first client render (shows coming soon, hydrates cleanly)
  // "checking": validating a preview key/token (render nothing, no flash)
  const [preview, setPreview] = React.useState<
    "idle" | "checking" | "granted" | "denied"
  >("idle");

  React.useEffect(() => {
    if (!gated || preview !== "idle") return;
    if (!hasPreviewCandidate()) {
      setPreview("denied");
      return;
    }
    setPreview("checking");
    resolvePreviewAccess()
      .then((ok) => setPreview(ok ? "granted" : "denied"))
      .catch(() => setPreview("denied"));
  }, [gated, preview]);

  const blocked = gated && preview !== "granted";

  // Above the pages, so that it stays put while the user is taken from one to
  // another, instead of being rebuilt, and flashing, with each of them.
  let content: React.ReactNode = (
    <>
      <LegalGate>
        <Outlet />
      </LegalGate>
      <SignOverlay />
      <IntroVideo />
    </>
  );
  if (blocked) {
    // While validating a preview key/token render nothing (no flash).
    content =
      preview === "checking" ? null : gate === "down" ? (
        <DownPage />
      ) : (
        <ComingSoonPage />
      );
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_BOOT_SCRIPT }} />
        <OneTrustScripts env={getAppEnv()} />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <HeadContent />
      </head>
      <body>
        {content}
        <Scripts />
      </body>
    </html>
  );
}
