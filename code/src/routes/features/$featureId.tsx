// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute } from "@tanstack/react-router";
import { FeaturePage } from "@/components/features/feature-page";

export const Route = createFileRoute("/features/$featureId")({
  component: FeatureRoute,
  head: () => ({ meta: [{ title: "Feature | Weave.js" }] }),
});

function FeatureRoute() {
  const { featureId } = Route.useParams();
  return <FeaturePage featureId={featureId} />;
}
