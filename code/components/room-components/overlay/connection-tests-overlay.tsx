// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { motion } from "framer-motion";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { topElementVariants } from "./variants";
import { Button } from "@/components/ui/button";
import { WeaveStoreAzureWebPubsub } from "@inditextech/weave-store-azure-web-pubsub/client";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { ROOM_FLOAT_GAP, ROOM_TOOLS_RESERVE } from "@/lib/room-layout";
import { X } from "lucide-react";

type LogKind = "sync" | "info" | "warn" | "error";

type LogEntry = {
  id: number;
  at: number;
  kind: LogKind;
  text: string;
};

/** What the log keeps; the box shows the last `LOG_SHOWN`. */
const LOG_KEPT = 50;
const LOG_SHOWN = 7;

const KIND_MARK: Record<LogKind, string> = {
  sync: "↻",
  info: "·",
  warn: "!",
  error: "✕",
};

const KIND_COLOR: Record<LogKind, string> = {
  sync: "text-[#15803d]",
  info: "text-[#3f6585]",
  warn: "text-[#b45309]",
  error: "text-[#c62828]",
};

const STATUS_COLOR: Record<string, string> = {
  [WEAVE_STORE_CONNECTION_STATUS.CONNECTED]: "#15803d",
  [WEAVE_STORE_CONNECTION_STATUS.CONNECTING]: "#b45309",
  [WEAVE_STORE_CONNECTION_STATUS.SWITCHING_ROOM]: "#b45309",
  [WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED]: "#5b7691",
  [WEAVE_STORE_CONNECTION_STATUS.ERROR]: "#c62828",
};

const STATUS_LOG: Record<string, { kind: LogKind; text: string }> = {
  [WEAVE_STORE_CONNECTION_STATUS.CONNECTED]: {
    kind: "info",
    text: "connected",
  },
  [WEAVE_STORE_CONNECTION_STATUS.CONNECTING]: {
    kind: "info",
    text: "connecting",
  },
  [WEAVE_STORE_CONNECTION_STATUS.SWITCHING_ROOM]: {
    kind: "info",
    text: "switching room",
  },
  [WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED]: {
    kind: "warn",
    text: "disconnected",
  },
  [WEAVE_STORE_CONNECTION_STATUS.ERROR]: {
    kind: "error",
    text: "connection error",
  },
};

const clock = (at: number) => new Date(at).toISOString().slice(11, 19);

/** The buttons of the box: the ones of the app, on its light surface. */
/** The box stands this high over the bottom edge, and over the main toolbar when they meet. */
const BOTTOM_GAP = ROOM_FLOAT_GAP;
const TOOLBAR_CLEARANCE = ROOM_TOOLS_RESERVE + ROOM_FLOAT_GAP;

const ACTION =
  "h-[28px] flex-1 rounded-none px-2 !text-xs font-normal cursor-pointer bg-[#1b1d22] text-white hover:bg-black hover:text-white focus-visible:ring-black/40 disabled:opacity-40";

const DANGER =
  "bg-[#e5484d] text-white hover:bg-[#d23a3f] focus-visible:ring-[#e5484d]/40";

export function ConnectionTestsOverlay() {
  const instance = useWeave((state) => state.instance);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);

  const [entries, setEntries] = React.useState<LogEntry[]>([]);
  const [lastSync, setLastSync] = React.useState<number | null>(null);
  const [syncCount, setSyncCount] = React.useState(0);
  const [, setTick] = React.useState(0);
  const nextId = React.useRef(0);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [aboveToolbar, setAboveToolbar] = React.useState(false);

  const connectionTestsShow = useCollaborationRoom(
    (state) => state.connection.tests.show,
  );
  const setConnectionTestsShow = useCollaborationRoom(
    (state) => state.setConnectionTestsShow,
  );

  const addEntry = React.useCallback((kind: LogKind, text: string) => {
    setEntries((previous) =>
      [...previous, { id: nextId.current++, at: Date.now(), kind, text }].slice(
        -LOG_KEPT,
      ),
    );
  }, []);

  // every change of the connection is a line of the log
  React.useEffect(() => {
    const entry = STATUS_LOG[weaveConnectionStatus];
    if (entry) {
      addEntry(entry.kind, entry.text);
    }
  }, [weaveConnectionStatus, addEntry]);

  // the time since the last sync moves while the box is open
  React.useEffect(() => {
    if (!connectionTestsShow) {
      return;
    }
    const interval = setInterval(() => setTick((tick) => tick + 1), 1000);
    return () => clearInterval(interval);
  }, [connectionTestsShow]);

  React.useEffect(() => {
    if (!instance) {
      return;
    }

    const handleOnSyncResponse = (timestamp: number) => {
      setLastSync(timestamp);
      setSyncCount((count) => count + 1);
      addEntry("sync", "sync response");
    };

    instance.addEventListener("onSyncResponse", handleOnSyncResponse);

    return () => {
      instance.removeEventListener("onSyncResponse", handleOnSyncResponse);
    };
  }, [instance, addEntry]);

  const handleConnect = React.useCallback(async () => {
    if (!instance) {
      return;
    }

    addEntry("info", "connect requested");
    await instance.getStore().connect();
  }, [instance, addEntry]);

  const handleDisconnect = React.useCallback(async () => {
    if (!instance) {
      return;
    }

    addEntry("info", "disconnect requested");
    await instance.getStore().disconnect();
  }, [instance, addEntry]);

  const handleRemoteDisconnect = React.useCallback(() => {
    if (!instance) {
      return;
    }

    addEntry("warn", "remote disconnection requested");
    (instance.getStore() as WeaveStoreAzureWebPubsub).simulateWebsocketError();
  }, [instance, addEntry]);

  // the box only rises over the main toolbar when they would be one on the other
  React.useLayoutEffect(() => {
    if (!connectionTestsShow) {
      return;
    }

    const measure = () => {
      const box = boxRef.current?.getBoundingClientRect();
      const toolbar = document
        .querySelector("[data-main-toolbar]")
        ?.getBoundingClientRect();
      setAboveToolbar(
        !!box &&
          !!toolbar &&
          box.left < toolbar.right &&
          box.right > toolbar.left,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (boxRef.current?.parentElement) {
      observer.observe(boxRef.current.parentElement);
    }
    const toolbar = document.querySelector("[data-main-toolbar]");
    if (toolbar) {
      observer.observe(toolbar);
    }
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [connectionTestsShow]);

  if (!connectionTestsShow) {
    return null;
  }

  const connected =
    weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTED;
  const disconnected =
    weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED;
  const color = STATUS_COLOR[weaveConnectionStatus] ?? "#5b7691";
  const shown = entries.slice(-LOG_SHOWN);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={topElementVariants}
      ref={boxRef}
      style={{
        bottom: aboveToolbar ? TOOLBAR_CLEARANCE : BOTTOM_GAP,
        // floating, the properties sidebar sits over the canvas: clear it
        // (its inset already holds the gap), else keep the float gap to the edge
        right: `max(calc(var(--room-right-i, 0px) - var(--room-right-w, 0px)), ${ROOM_FLOAT_GAP}px)`,
      }}
      className="w-[320px] absolute z-[12] flex flex-col bg-white text-[#0b2a45] font-inter border border-[#cfe4f7] shadow-[0_4px_16px_rgba(13,60,110,0.14),0_1px_3px_rgba(13,60,110,0.1)]"
    >
      <div className="flex h-[36px] items-center gap-2 border-b border-[#dcebf8] pl-3 pr-1">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none"
          style={{ background: color }}
        />
        <span className="flex-1 text-xs text-[#3f6585]">Connection test</span>
        <span
          role="status"
          className="text-[11px] uppercase tracking-[0.08em]"
          style={{ color }}
        >
          {weaveConnectionStatus}
        </span>
        <button
          aria-label="Close"
          className="flex size-7 cursor-pointer items-center justify-center bg-transparent text-[#3f6585] transition-colors hover:bg-[#0d99ff] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]"
          onClick={() => {
            setConnectionTestsShow(false);
          }}
        >
          <X size={16} strokeWidth={1} />
        </button>
      </div>
      <ol
        aria-label="Connection events"
        className="flex h-[148px] flex-col justify-end gap-[3px] overflow-hidden px-3 py-2 font-mono text-[11px]"
      >
        {shown.length === 0 && (
          <li className="text-[#5b7691]">No events yet</li>
        )}
        {shown.map((entry) => (
          <li
            key={entry.id}
            className="conn-log-in flex gap-2 whitespace-nowrap"
          >
            <time className="shrink-0 text-[#5b7691]">{clock(entry.at)}</time>
            <span
              aria-hidden="true"
              className={cn("w-[10px] shrink-0", KIND_COLOR[entry.kind])}
            >
              {KIND_MARK[entry.kind]}
            </span>
            <span className="truncate">{entry.text}</span>
          </li>
        ))}
      </ol>
      <div className="flex justify-between border-t border-[#dcebf8] px-3 py-1.5 text-[11px] text-[#3f6585]">
        <span>
          last sync{" "}
          {lastSync === null
            ? "-"
            : formatDistanceToNowStrict(lastSync, { addSuffix: true })}
        </span>
        <span>{syncCount} syncs</span>
      </div>
      <div className="flex gap-1 border-t border-[#dcebf8] p-2 pointer-events-auto">
        <Button
          variant="ghost"
          size="sm"
          className={ACTION}
          title={disconnected ? undefined : "Already connected"}
          onClick={handleConnect}
          disabled={!disconnected}
        >
          Connect
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(ACTION, DANGER)}
          onClick={handleDisconnect}
          disabled={!connected}
        >
          Disconnect
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(ACTION, DANGER)}
          title="Close the socket with an error"
          onClick={handleRemoteDisconnect}
          disabled={!connected}
        >
          Remote drop
        </Button>
      </div>
    </motion.div>
  );
}
