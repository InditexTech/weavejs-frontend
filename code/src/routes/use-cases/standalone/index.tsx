// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createFileRoute, redirect } from "@tanstack/react-router";

// The address this use case had before it was called Design review.
export const Route = createFileRoute("/use-cases/standalone/")({
  beforeLoad: () => {
    throw redirect({ href: "/use-cases/design-review", replace: true });
  },
});
