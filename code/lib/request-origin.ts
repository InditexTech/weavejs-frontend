// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { createServerFn } from "@tanstack/react-start";

type HeaderGetter = (name: string) => string | null | undefined;

const HOST_PATTERN = /^[a-z0-9.-]+(:\d{1,5})?$/i;

function firstValue(value: string | null | undefined): string | undefined {
  const first = value?.split(",")[0]?.trim();
  return first ? first : undefined;
}

/**
 * The origin the visitor used, as seen behind the ingress: `X-Forwarded-Proto` and
 * `X-Forwarded-Host`, then the request's own scheme and `Host`. A host that is not a plain
 * hostname (with an optional port) is ignored.
 */
export function resolveOrigin(
  getHeader: HeaderGetter,
  requestUrl: URL,
): string {
  const forwardedProto = firstValue(
    getHeader("x-forwarded-proto"),
  )?.toLowerCase();
  const proto =
    forwardedProto === "http" || forwardedProto === "https"
      ? forwardedProto
      : requestUrl.protocol.replace(":", "");

  const candidates = [
    firstValue(getHeader("x-forwarded-host")),
    firstValue(getHeader("host")),
  ];
  const host =
    candidates.find((c) => c !== undefined && HOST_PATTERN.test(c)) ??
    requestUrl.host;

  return `${proto}://${host}`;
}

export const getRequestOrigin = createServerFn({ method: "GET" }).handler(
  async () => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const request = getRequest();
    return resolveOrigin(
      (name) => request.headers.get(name),
      new URL(request.url),
    );
  },
);
