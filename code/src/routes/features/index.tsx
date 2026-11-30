// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute } from "@tanstack/react-router";
import { FeaturesPage } from "@/components/features/features-page";

export const Route = createFileRoute("/features/")({
  component: FeaturesPage,
  head: () => ({ meta: [{ title: "Features | Weave.js" }] }),
});
