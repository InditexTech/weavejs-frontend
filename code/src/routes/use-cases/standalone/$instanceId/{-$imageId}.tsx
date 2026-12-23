// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute, redirect } from "@tanstack/react-router";

// The address of a room before this use case was called Design review.
export const Route = createFileRoute(
  "/use-cases/standalone/$instanceId/{-$imageId}",
)({
  beforeLoad: ({ params }) => {
    const { instanceId, imageId } = params;
    throw redirect({
      href: `/use-cases/design-review/${instanceId}${imageId ? `/${imageId}` : ""}`,
      replace: true,
    });
  },
});
