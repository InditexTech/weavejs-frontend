// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type ErrorInfo = {
  title: string;
  description: string;
  action: string;
  href: string;
  // a new try only helps when the failure can pass: not when there was nothing to open
  canRetry: boolean;
};

const BACK_HOME = { action: "Back to home", href: "/", canRetry: true };

const COMMON_ERRORS: Record<string, ErrorInfo> = {
  "room-required-parameters": {
    title: "There is no room to open",
    description:
      "No room was given. Open one from your rooms, or follow the link you were sent again.",
    ...BACK_HOME,
    canRetry: false,
  },
  "room-failed-connection": {
    title: "The room could not be reached",
    description:
      "A connection error happened while joining the room. Check your connection and try again.",
    ...BACK_HOME,
  },
  "room-connection-url": {
    title: "The room could not be reached",
    description:
      "The address to connect to the room could not be obtained. If it keeps happening, contact the support team.",
    ...BACK_HOME,
  },
};

const UNKNOWN: ErrorInfo = {
  title: "Something went wrong",
  description:
    "An unknown error happened. If it keeps happening, contact the support team.",
  ...BACK_HOME,
};

export const getError = (errorCode: string): ErrorInfo =>
  COMMON_ERRORS[errorCode] ?? UNKNOWN;
