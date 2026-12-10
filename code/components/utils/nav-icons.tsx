// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

type IconProps = Omit<React.SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  strokeWidth?: number | string;
};

const createIcon = (displayName: string, children: React.ReactNode) => {
  const Icon = ({
    size = 24,
    strokeWidth = 2,
    className,
    ...props
  }: Readonly<IconProps>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
  Icon.displayName = displayName;
  return Icon;
};

/** A lightbulb: the idea you could build with Weave.js. */
export const UseCasesIcon = createIcon(
  "UseCasesIcon",
  <>
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
    <path d="M9 18h6" />
    <path d="M10 22h4" />
  </>,
);

/** One piece of each kind: circle, square, triangle and plus. */
export const FeaturesIcon = createIcon(
  "FeaturesIcon",
  <>
    <circle cx="7" cy="7" r="3.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <path d="M7 13.5 10.5 20.5h-7z" />
    <path d="M17 13.5v7" />
    <path d="M13.5 17h7" />
  </>,
);
