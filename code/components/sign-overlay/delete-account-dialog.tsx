// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { PREVIEW_FAILED, useDeleteAccount } from "@/store/delete-account";
import type { OwnedRoom } from "@/api/account/get-deletion-preview";

/** The rooms that are named; the rest are counted. */
const MAX_NAMED_ROOMS = 5;

export const sameEmail = (typed: string, email: string) =>
  typed.trim().toLowerCase() === email.trim().toLowerCase();

const roomsText = (count: number) =>
  count === 1 ? "1 room" : `${count} rooms`;

function OwnedRooms({ rooms }: Readonly<{ rooms: OwnedRoom[] }>) {
  const named = rooms.slice(0, MAX_NAMED_ROOMS);
  const more = rooms.length - named.length;
  return (
    <li>
      <b className="font-normal text-[#1b1d22]">
        {roomsText(rooms.length)} you own
      </b>{" "}
      (
      {named.map((room, index) => (
        <React.Fragment key={room.roomId}>
          {index > 0 && ", "}
          <span className="break-words">{room.name}</span>
        </React.Fragment>
      ))}
      {more > 0 && `, and ${more} more`}) and all their pages and content
    </li>
  );
}

/** "Do you really want to delete your account and data?" */
export function DeleteAccountDialog({
  onDeleted,
}: Readonly<{ onDeleted: () => Promise<void> | void }>) {
  const open = useDeleteAccount((s) => s.open);
  const previewStatus = useDeleteAccount((s) => s.previewStatus);
  const preview = useDeleteAccount((s) => s.preview);
  const pending = useDeleteAccount((s) => s.pending);
  const error = useDeleteAccount((s) => s.error);
  const cancel = useDeleteAccount((s) => s.cancel);
  const confirm = useDeleteAccount((s) => s.confirm);
  const { session } = useGetSession();
  const email = session?.user?.email ?? "";

  const emailId = React.useId();
  const [typed, setTyped] = React.useState("");
  React.useEffect(() => {
    if (!open) setTyped("");
  }, [open]);

  const ready = previewStatus === "ready" && preview !== null;
  const matches = email !== "" && sameEmail(typed, email);
  const rooms = preview?.rooms ?? [];
  const finishing = pending && preview === null;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => !next && cancel()}
      onCloseAutoFocus={(event) => {
        const target = useDeleteAccount.getState().returnFocusTo;
        if (!target?.isConnected) return;
        event.preventDefault();
        target.focus();
      }}
      tone="danger"
      icon={Trash2}
      title="Delete account & data"
      description={
        finishing ? (
          "Finishing the deletion of your account…"
        ) : (
          <>
            This action is{" "}
            <b className="font-normal text-[#1b1d22]">permanent</b> and cannot
            be undone.
          </>
        )
      }
      confirmLabel="DELETE PERMANENTLY"
      pendingLabel="DELETING…"
      pending={pending}
      confirmDisabled={!ready || !matches}
      onConfirm={() => void confirm(onDeleted)}
    >
      {!finishing && (
        <div className="flex flex-col gap-3 px-4 pb-4 text-[12.5px] leading-[1.55] text-[#5b606b]">
          {previewStatus === "loading" && (
            <p role="status">Checking which rooms you own…</p>
          )}
          {previewStatus === "error" && (
            <p role="alert" className="text-[#b42329]">
              {PREVIEW_FAILED}
            </p>
          )}
          {ready && (
            <>
              <div>
                <p>The following will be deleted:</p>
                <ul className="mt-1 list-disc pl-5">
                  {rooms.length > 0 && <OwnedRooms rooms={rooms} />}
                  <li>Your profile data (name, email and avatar)</li>
                  <li>Your session and access to the Showcase</li>
                </ul>
              </div>
              {rooms.length > 0 && (
                <p className="border border-[#e5484d]/30 bg-[#fdecec] px-3 py-2 text-[#b42329]">
                  Other users collaborating in your rooms will lose access to
                  them.
                </p>
              )}
              <div>
                <p>What stays:</p>
                <ul className="mt-1 list-disc pl-5">
                  <li>
                    Content you added to rooms owned by other people stays in
                    those rooms.
                  </li>
                  <li>
                    Records that we have to keep for legal purposes are
                    retained.
                  </li>
                  <li>Backups and logs are not erased immediately.</li>
                </ul>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor={emailId}
                  className="block text-[12.5px] font-normal"
                >
                  To confirm, type your email{" "}
                  <b className="break-all font-normal text-[#1b1d22]">
                    {email}
                  </b>
                </Label>
                <Input
                  id={emailId}
                  type="text"
                  inputMode="email"
                  autoComplete="off"
                  spellCheck={false}
                  value={typed}
                  placeholder={email}
                  disabled={pending}
                  onChange={(event) => setTyped(event.target.value)}
                  className="rounded-none"
                />
                <p className="text-xs">
                  You may be asked to sign in again with your provider before
                  the deletion is completed.
                </p>
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="text-[#b42329]">
              {error}
            </p>
          )}
        </div>
      )}
    </ConfirmDialog>
  );
}
