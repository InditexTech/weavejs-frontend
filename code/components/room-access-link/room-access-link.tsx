// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Lineicons } from "@lineiconshq/react-lineicons";
import { GoogleOutlined, GithubOutlined } from "@lineiconshq/free-icons";
import { ShowcaseLeftSidebar } from "../showcase/showcase.left-sidebar";
import { useSidebarColumns } from "@/store/sidebar";
import { useGetSession } from "../room-components/hooks/use-get-session";
import { Divider } from "../room-components/overlay/divider";
import { Button } from "../ui/button";
import { reportSignInError, startSocialSignIn } from "@/lib/sign-in";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Ban, Shield } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { putRoomAccessLink } from "@/api/rooms/put-room-access-link";
import { Badge } from "../ui/badge";
import { Toaster } from "../ui/sonner";
import { UnavailableScreen } from "../room-components/room-loader/room-unavailable";
import { LegalConsentCheckbox } from "../legal/legal-consent-checkbox";
import { useLegalConsent } from "../legal/use-legal-consent";

export const RoomAccessLink = () => {
  const sidebarColumns = useSidebarColumns();
  const navigate = useNavigate();
  const { accepted, setAccepted, error, guard, checkboxRef, documents } =
    useLegalConsent();

  const { session, isPending, error: sessionError } = useGetSession();

  const search = useRouterState({
    select: (s) => s.location.search,
  });

  const accessPayload = React.useMemo(() => {
    const params = new URLSearchParams(search);
    const fromUrl = params.get("p");
    if (fromUrl) return fromUrl;
    // After an OAuth redirect the ?p= param is gone; recover from sessionStorage.
    return sessionStorage.getItem("weave_access_link_payload");
  }, [search]);

  const tokens = React.useMemo(() => {
    if (!accessPayload) {
      return null;
    }

    let payload: string;
    try {
      payload = atob(accessPayload);
    } catch {
      return null;
    }
    const tokens = payload.split(" | ");
    const [accessId, accessRoomId, accessCode] = tokens;

    if (!accessId || !accessRoomId || !accessCode) {
      return null;
    }

    // Reject accessId values containing path-traversal or URL-delimiter characters
    // to prevent a crafted payload from redirecting the request to a different endpoint.
    if (/[/?#]/.test(accessId) || accessId.includes("..")) {
      return null;
    }

    return { accessId, accessRoomId, accessCode };
  }, [accessPayload]);

  const processingAccess = useMutation({
    mutationFn: async ({
      accessId,
      accessCode,
    }: {
      accessId: string;
      accessCode: string;
    }) => {
      return await putRoomAccessLink(accessId, accessCode);
    },
    onSuccess: (data) => {
      navigate({ to: `/rooms/${data.roomId}` });
    },
  });

  React.useEffect(() => {
    if (!tokens) {
      return;
    }

    if (!session) {
      return;
    }

    if (!processingAccess.isIdle) {
      return;
    }

    // Clear the payload from sessionStorage now that tokens are in memory.
    sessionStorage.removeItem("weave_access_link_payload");

    processingAccess.mutate({
      accessId: tokens.accessId,
      accessCode: tokens.accessCode,
    });
  }, [tokens, session, processingAccess]);

  if (sessionError) {
    return (
      <div role="alert" className="h-dvh w-full">
        <UnavailableScreen
          title="We couldn't check your session"
          body="Something went wrong on our side. Try again in a moment."
        >
          <Button
            className="h-[40px] cursor-pointer rounded-none px-5 font-light uppercase tracking-wider"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        </UnavailableScreen>
      </div>
    );
  }

  if (isPending) {
    return (
      <div role="status" className="h-dvh w-full bg-neutral-100">
        <span className="sr-only">Checking your access link…</span>
      </div>
    );
  }

  if (!tokens) {
    return (
      <div role="alert" className="h-dvh w-full">
        <UnavailableScreen
          title="This access link isn't valid"
          body="It may be incomplete or damaged. Ask the owner of the room for a new link."
        >
          <Button
            className="h-[40px] cursor-pointer rounded-none px-5 font-light uppercase tracking-wider"
            onClick={() => navigate({ to: "/" })}
          >
            Back to home
          </Button>
        </UnavailableScreen>
      </div>
    );
  }

  return (
    <>
      <main
        className={`w-full h-full grid ${sidebarColumns} justify-center items-center relative`}
      >
        <ShowcaseLeftSidebar />
        <div className="w-full h-dvh flex flex-col items-center justify-center">
          <div className="max-w-lg w-full h-full lg:h-auto flex flex-col gap-8 items-center justify-center bg-background">
            <div className="w-full flex flex-col justify-center items-center gap-8 text-xl">
              {processingAccess.isPending && (
                <>
                  <div className="flex flex-col justify-center items-center gap-3">
                    <Shield size={48} strokeWidth={1} />
                    <div className="flex flex-col justify-center items-center gap-1">
                      <p className="font-light text-xl text-[#757575]">
                        PROCESSING ROOM ACCESS
                      </p>
                      <p className="font-light text-base">Loading…</p>
                    </div>
                  </div>
                  <div className="w-full flex flex-col gap-2 justify-center items-center">
                    <div className="text-center text-base text-[#757575]">
                      <p>ROOM ID</p>
                    </div>
                    <Badge
                      className="ml-2 text-base max-w-lg rounded-sm overflow-hidden text-ellipsis whitespace-nowrap"
                      variant="outline"
                    >
                      {tokens.accessRoomId}
                    </Badge>
                  </div>
                </>
              )}
              {!processingAccess.isError && processingAccess.isSuccess && (
                <div className="flex flex-col justify-center items-center gap-3">
                  <Shield size={48} strokeWidth={1} />
                  <div className="flex flex-col justify-center items-center gap-1">
                    <p className="font-light text-xl text-[#757575] uppercase">
                      Permission granted!
                    </p>
                    <p className="font-light text-base">
                      Redirecting to the room...
                    </p>
                  </div>
                </div>
              )}
              {processingAccess.isError && processingAccess.error && (
                <>
                  <div className="flex flex-col justify-center items-center gap-3">
                    <Ban size={48} strokeWidth={1} />
                    <p className="font-light text-xl text-[#757575] uppercase">
                      {processingAccess.error.message}
                    </p>
                  </div>
                  <div className="w-full flex flex-col gap-2 justify-center items-center">
                    <div className="text-center text-base text-[#757575]">
                      <p>ROOM ID</p>
                    </div>
                    <Badge
                      className="ml-2 text-base max-w-lg rounded-sm overflow-hidden text-ellipsis whitespace-nowrap"
                      variant="outline"
                    >
                      {tokens.accessRoomId}
                    </Badge>
                  </div>
                  <Button
                    onClick={() => processingAccess.reset()}
                    className="cursor-pointer rounded-none"
                  >
                    TRY AGAIN
                  </Button>
                </>
              )}
              {!session && (
                <p className="text-lg">
                  To access the room, sign in with one of our available social
                  logins.
                </p>
              )}
            </div>
            {!session && (
              <>
                <Divider className="h-[0.5px] w-full" />
                <LegalConsentCheckbox
                  checked={accepted}
                  onCheckedChange={setAccepted}
                  error={error}
                  checkboxRef={checkboxRef}
                />
                <div className="flex flex-col gap-1">
                  <Button
                    variant="outline"
                    aria-disabled={!accepted}
                    className="cursor-pointer font-inter font-light rounded-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                    onClick={async () => {
                      await guard(async () => {
                        if (accessPayload) {
                          sessionStorage.setItem(
                            "weave_access_link_payload",
                            accessPayload,
                          );
                        }
                        try {
                          await startSocialSignIn({
                            provider: "google",
                            callbackURL:
                              window.location.origin + window.location.pathname,
                            accepted: documents,
                          });
                        } catch (error) {
                          if (!reportSignInError(error)) throw error;
                        }
                      });
                    }}
                  >
                    <Lineicons
                      icon={GoogleOutlined}
                      strokeWidth={1}
                      className="!w-[32px] !h-[32px]"
                    />
                    SIGN IN WITH GOOGLE
                  </Button>
                  <Button
                    variant="outline"
                    aria-disabled={!accepted}
                    className="cursor-pointer font-inter font-light rounded-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                    onClick={async () => {
                      await guard(async () => {
                        if (accessPayload) {
                          sessionStorage.setItem(
                            "weave_access_link_payload",
                            accessPayload,
                          );
                        }
                        try {
                          await startSocialSignIn({
                            provider: "github",
                            callbackURL:
                              window.location.origin + window.location.pathname,
                            accepted: documents,
                          });
                        } catch (error) {
                          if (!reportSignInError(error)) throw error;
                        }
                      });
                    }}
                  >
                    <Lineicons
                      icon={GithubOutlined}
                      strokeWidth={1}
                      className="!w-[32px] !h-[32px]"
                    />
                    SIGN IN WITH GITHUB
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      <Toaster />
    </>
  );
};
