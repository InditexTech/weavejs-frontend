// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Link } from "@tanstack/react-router";
import { CircleUserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Takes someone who is not signed in to the sign-in, and back to this page after it. */
export const SignInLink = ({ next }: Readonly<{ next: string }>) => (
  <Button
    asChild
    className="h-[40px] w-fit shrink-0 cursor-pointer rounded-none font-inter text-sm font-light tracking-wide"
  >
    <Link to="/" search={{ next }}>
      <CircleUserRound aria-hidden="true" strokeWidth={1} className="size-4" />
      SIGN IN
    </Link>
  </Button>
);
