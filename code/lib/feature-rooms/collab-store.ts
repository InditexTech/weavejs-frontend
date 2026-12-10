// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import * as Y from "yjs";
import { WeaveStore, defaultInitialState } from "@inditextech/weave-sdk";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import type { WeaveStoreOptions } from "@inditextech/weave-types";

/** What the updates that come from another peer are marked with, so the history of a peer ignores them. */
const REMOTE = "feature-room-remote";

const base64ToBytes = (value: string) => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

/**
 * The peers of a feature room that share a canvas, in the same page: each one has its own
 * instance and its own store, and what one does is sent to the others, as a server would.
 */
export class PeerGroup {
  readonly peers = new Set<WeaveStoreLocalPeer>();

  /** Tells every peer, but the one that changed, who is there and what they are doing. */
  notifyAwareness(except?: WeaveStoreLocalPeer) {
    for (const peer of this.peers) {
      if (peer !== except) peer.handleAwarenessChange(true);
    }
  }
}

/**
 * A store for the rooms of the features that need more than one person: the document is
 * shared with the other peers of its group, and so is who is there, where the pointer is and
 * what is selected. Nothing leaves the page and nothing is kept.
 */
export class WeaveStoreLocalPeer extends WeaveStore {
  name = "store-local-peer";
  supportsUndoManager = true;
  protected roomId = "local-peers";
  private awareness: Record<string, unknown> = {};
  private readonly initialRoom: string | undefined;

  constructor(
    private readonly group: PeerGroup,
    initialRoom: string | undefined,
    storeOptions: WeaveStoreOptions,
  ) {
    super(storeOptions);
    this.initialRoom = initialRoom;
  }

  async connect() {
    const document = this.getDocument();
    const other = [...this.group.peers].find((peer) => peer !== this);

    if (other) {
      Y.applyUpdate(
        document,
        Y.encodeStateAsUpdate(other.getDocument()),
        REMOTE,
      );
    } else if (this.initialRoom) {
      Y.applyUpdate(document, base64ToBytes(this.initialRoom), REMOTE);
    } else {
      defaultInitialState(document);
    }

    document.on("update", (update: Uint8Array, origin: unknown) => {
      if (origin === REMOTE) return;
      for (const peer of this.group.peers) {
        if (peer !== this) Y.applyUpdate(peer.getDocument(), update, REMOTE);
      }
    });

    this.group.peers.add(this);
    this.handleConnectionStatusChange(WEAVE_STORE_CONNECTION_STATUS.CONNECTED);
    // the new one learns who is there, and the ones that were there learn about her
    this.handleAwarenessChange(true);
    this.group.notifyAwareness(this);
  }

  async disconnect() {
    this.group.peers.delete(this);
    this.awareness = {};
    this.group.notifyAwareness();
    this.handleConnectionStatusChange(
      WEAVE_STORE_CONNECTION_STATUS.DISCONNECTED,
    );
  }

  handleAwarenessChange(emit = true) {
    if (!this.instance || !emit) return;
    const others = [...this.group.peers]
      .filter((peer) => peer !== this)
      .map((peer) => peer.awareness);
    this.instance.emitEvent("onAwarenessChange", others);
  }

  setAwarenessInfo(field: string, value: unknown) {
    const next = { ...this.awareness };
    if (value === undefined) delete next[field];
    else next[field] = value;
    this.awareness = next;
    this.group.notifyAwareness(this);
  }
}
