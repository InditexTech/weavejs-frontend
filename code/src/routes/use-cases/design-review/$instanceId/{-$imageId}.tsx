// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute } from "@tanstack/react-router";
import { NoSsr } from "@/components/room-components/no-ssr";
import { StandaloneImagePage } from "@/components/use-cases/standalone/components/image-page/image-page";
import { ClientOnly } from "@tanstack/react-router";
import { AppProviders } from "@/src/providers";
import { RequireSession } from "@/components/session/require-session";
import { DesktopOnly } from "@/components/utils/desktop-only";
import { NotFound } from "@/components/not-found/not-found";

export const Route = createFileRoute(
  "/use-cases/design-review/$instanceId/{-$imageId}",
)({
  component: ImagePage,
  head: () => ({
    meta: [
      {
        title: "Image | Design review | Weave.js",
      },
    ],
  }),
  notFoundComponent: NotFound,
});

function ImagePage() {
  return (
    <RequireSession>
      <NoSsr>
        <DesktopOnly>
          <ClientOnly fallback={null}>
            <AppProviders>
              <StandaloneImagePage />
            </AppProviders>
          </ClientOnly>
        </DesktopOnly>
      </NoSsr>
    </RequireSession>
  );
}
