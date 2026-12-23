// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute } from "@tanstack/react-router";
import { DownPage } from "@/components/down/down-page";

export const Route = createFileRoute("/down")({
  component: DownPage,
  head: () => ({
    meta: [
      { title: "Down | Weave.js" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});
