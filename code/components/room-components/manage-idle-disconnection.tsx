// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useNavigate } from "@tanstack/react-router";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useWeave } from "@inditextech/weave-react";
import { useIdleDetectionUser } from "./hooks/use-idle-detection-user";
import { useCollaborationRoom } from "@/store/store";

const TIME_UNTIL_DISCONNECTION_SECONDS = 20; // 20 seconds

export const ManageIdleDisconnection = () => {
  const navigate = useNavigate();

  const timeoutRef = React.useRef<NodeJS.Timeout | undefined>(undefined);
  const timeElapsedIntervalRef = React.useRef<NodeJS.Timeout | undefined>(
    undefined,
  );
  const [disconnectionStarted, setDisconnectionStarted] =
    React.useState<boolean>(false);

  const [disconnectionCounter, setDisconnectionCounter] =
    React.useState<number>(0);

  const [showIdleWarning, setShowIdleWarning] = React.useState(false);

  const instance = useWeave((state) => state.instance);

  const room = useCollaborationRoom((state) => state.room);

  const userInactive = useIdleDetectionUser();

  React.useEffect(() => {
    if (!instance) return;

    if (userInactive && !disconnectionStarted) {
      setDisconnectionStarted(true);
      setDisconnectionCounter(TIME_UNTIL_DISCONNECTION_SECONDS);
      setShowIdleWarning(true);
      timeoutRef.current = setTimeout(async () => {
        setShowIdleWarning(false);
        sessionStorage.removeItem(`weave.js_${room}`);
        console.log("Idle disconnect");
        await instance?.getStore().disconnect();
        navigate({ to: "/rooms" });
      }, TIME_UNTIL_DISCONNECTION_SECONDS * 1000);
      timeElapsedIntervalRef.current = setInterval(() => {
        setDisconnectionCounter((prev) => prev - 1);
      }, 1000);
    }
  }, [instance, navigate, room, userInactive, disconnectionStarted]);

  if (!showIdleWarning) {
    return null;
  }

  const stayConnected = () => {
    clearTimeout(timeoutRef.current);
    clearInterval(timeElapsedIntervalRef.current);
    setDisconnectionStarted(false);
    setDisconnectionCounter(0);
    setShowIdleWarning(false);
  };

  return (
    <ConfirmDialog
      open={showIdleWarning}
      onOpenChange={(open) => !open && stayConnected()}
      tone="warning"
      title="Still there?"
      description="You've been inactive, so we'll disconnect you from the room soon."
      confirmLabel="STAY CONNECTED"
      onConfirm={stayConnected}
      footer={
        <>
          <div
            className="font-inter text-sm text-[#5b606b] tabular-nums self-center sm:mr-auto"
            role="timer"
          >
            Disconnecting in {disconnectionCounter}s
          </div>
          <Button
            type="button"
            autoFocus
            className="cursor-pointer font-inter rounded-none bg-[#1b1d22] text-white hover:bg-black"
            onClick={stayConnected}
          >
            STAY CONNECTED
          </Button>
        </>
      }
    >
      <div className="h-0.5 w-full bg-[#e4e6eb]" aria-hidden="true">
        <div
          className="confirm-drain h-full bg-[#ffb224]"
          style={{
            animationDuration: `${TIME_UNTIL_DISCONNECTION_SECONDS}s`,
          }}
        />
      </div>
    </ConfirmDialog>
  );
};
