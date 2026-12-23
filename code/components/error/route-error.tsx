// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { UnavailableScreen } from "@/components/room-components/room-loader/room-unavailable";

/** What any page shows when it throws while rendering, instead of a blank screen. */
export function RouteError({ reset }: Readonly<ErrorComponentProps>) {
  const router = useRouter();

  return (
    <div role="alert" className="h-dvh w-full">
      <UnavailableScreen
        title="This page didn't load"
        body="Something went wrong on our side. Try again, or go back to the home."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button
            className="h-[40px] cursor-pointer rounded-none px-5 font-light uppercase tracking-wider"
            onClick={() => {
              reset();
              router.invalidate();
            }}
          >
            Try again
          </Button>
          <Button
            variant="outline"
            className="h-[40px] cursor-pointer rounded-none px-5 font-light uppercase tracking-wider"
            onClick={() => router.navigate({ to: "/" })}
          >
            Back to home
          </Button>
        </div>
      </UnavailableScreen>
    </div>
  );
}
