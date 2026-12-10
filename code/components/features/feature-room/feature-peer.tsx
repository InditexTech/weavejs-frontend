// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Weave } from "@inditextech/weave-sdk";
import type {
  WeaveNodesSelectionPlugin,
  WeaveStageZoomPlugin,
} from "@inditextech/weave-sdk";
import { WEAVE_INSTANCE_STATUS } from "@inditextech/weave-types";
import type { WeaveFont, WeaveUser } from "@inditextech/weave-types";
import useGetRendererKonvaBase from "@/components/room-components/hooks/use-get-renderer-konva-base";
import { FONTS } from "@/components/utils/weave/fonts";
import { getContrastTextColor, stringToColor } from "@/lib/utils";
import {
  PeerGroup,
  WeaveStoreLocalPeer,
} from "@/lib/feature-rooms/collab-store";
import type { FeatureRoomDefinition } from "@/lib/feature-rooms";

const noFonts = async (): Promise<WeaveFont[]> => [];

/** Who is in the canvas, as that canvas knows it: a round badge for each person, in her own color. */
export const PeopleBadge = ({
  instance,
  user,
}: Readonly<{ instance: Weave | null; user: WeaveUser }>) => {
  const [users, setUsers] = React.useState<Record<string, WeaveUser>>({});

  React.useEffect(() => {
    if (!instance) {
      setUsers({});
      return;
    }
    const onUsers = (next: Record<string, WeaveUser>) => setUsers({ ...next });
    // who is there already, as the canvas knows it, before the next change is told
    onUsers(
      Object.fromEntries(instance.getUsers().map((other) => [other.id, other])),
    );
    instance.addEventListener("onConnectedUsersChange", onUsers);
    return () =>
      instance.removeEventListener("onConnectedUsersChange", onUsers);
  }, [instance]);

  // the instance tells about the others; the first of the people is whoever this canvas is
  const people = [
    user,
    ...Object.values(users).filter((other) => other.id !== user.id),
  ];

  return (
    <div className="absolute left-3 top-3 z-10 flex items-center gap-2 bg-white px-2 py-1 font-inter text-xs shadow-surface">
      <span>{user.name}</span>
      <ul aria-label="People in this canvas" className="m-0 flex list-none p-0">
        {people.map((person) => (
          <li
            key={person.id}
            title={person.name}
            style={{
              background: stringToColor(person.name),
              color: getContrastTextColor(stringToColor(person.name)),
            }}
            className="-ml-1 flex size-5 items-center justify-center rounded-full border border-white text-[10px] first:ml-0"
          >
            {person.name.charAt(0).toUpperCase()}
          </li>
        ))}
      </ul>
    </div>
  );
};

/** The paths the simulated person follows over the scene, in the coordinates of the scene. */
const pointerAt = (time: number) => ({
  x: 500 + Math.cos(time / 900) * 260,
  y: 330 + Math.sin(time / 600) * 130,
});

/**
 * The canvas of the other person: an instance of its own, without the bindings of React, that
 * shares its document and its presence with the visitor's through the group. When nobody is
 * using it, she moves her pointer and picks the shapes by herself.
 */
export const PeerPane = ({
  definition,
  group,
  onInstance,
  onStepEvent,
}: Readonly<{
  definition: FeatureRoomDefinition;
  group: PeerGroup;
  onInstance: (instance: Weave | null) => void;
  onStepEvent: (instance: Weave) => () => void;
}>) => {
  const renderer = useGetRendererKonvaBase();
  const container = React.useRef<HTMLDivElement>(null);
  const hovered = React.useRef(false);
  const peer = definition.peer;
  const [instance, setInstance] = React.useState<Weave | null>(null);

  React.useEffect(() => {
    const element = container.current;
    if (!renderer || !element || !peer) return;
    const parts = definition.create({ user: peer.user });
    const store = new WeaveStoreLocalPeer(group, undefined, {
      getUser: () => peer.user,
      undoManagerOptions: { captureTimeout: 500 },
    });
    const rect = element.getBoundingClientRect();
    const weave = new Weave(
      {
        store,
        renderer,
        nodes: parts.nodes,
        actions: parts.actions,
        plugins: parts.plugins,
        fonts: definition.fonts ? FONTS : noFonts,
        logger: { level: "error", modules: [] },
      },
      {
        container: element,
        width: rect.width || 600,
        height: rect.height || 600,
      },
    );
    const onStatus = (status: string) => {
      if (status === WEAVE_INSTANCE_STATUS.RUNNING) {
        weave.triggerAction("selectionTool");
        window.setTimeout(
          () =>
            weave
              .getPlugin<WeaveStageZoomPlugin>("stageZoom")
              ?.fitToScreen({ overrideZoom: true }),
          150,
        );
        // the plugins are ready now: say again who is there, since the first answer came before them
        weave.getStore().handleAwarenessChange(true);
        weave.emitEvent("onUsersChange");
        setInstance(weave);
        onInstance(weave);
      }
    };
    weave.addEventListener("onInstanceStatus", onStatus);
    weave.start();
    return () => {
      weave.removeEventListener("onInstanceStatus", onStatus);
      setInstance(null);
      onInstance(null);
      weave.destroy();
    };
  }, [renderer, definition, group, peer, onInstance]);

  // the steps that are about what this canvas receives
  React.useEffect(() => {
    if (!instance) return;
    return onStepEvent(instance);
  }, [instance, onStepEvent]);

  // what she does by herself
  React.useEffect(() => {
    if (!instance || !peer) return;
    const store = instance.getStore();
    const timers: number[] = [];
    if (peer.bot.pointer) {
      const started = performance.now();
      timers.push(
        window.setInterval(() => {
          if (hovered.current) return;
          const { x, y } = pointerAt(performance.now() - started);
          store.setAwarenessInfo("userPointer", {
            rawUser: peer.user,
            user: peer.user.id,
            name: peer.user.name,
            x,
            y,
          });
        }, 60),
      );
    }
    if (peer.bot.selection) {
      const ids = (definition.seed ?? []).map((node) => node.id);
      let index = 0;
      timers.push(
        window.setInterval(() => {
          if (hovered.current || ids.length === 0) return;
          const plugin =
            instance.getPlugin<WeaveNodesSelectionPlugin>("nodesSelection");
          const node = instance
            .getStage()
            .findOne(`#${ids[index % ids.length]}`);
          index += 1;
          if (plugin && node) plugin.setSelectedNodes([node]);
        }, 3500),
      );
    }
    return () => {
      for (const timer of timers) window.clearInterval(timer);
    };
  }, [instance, peer, definition.seed]);

  return (
    <div
      className="absolute inset-y-0 right-0 w-1/2 border-l border-[#9a9a9a]"
      onPointerEnter={() => {
        hovered.current = true;
      }}
      onPointerLeave={() => {
        hovered.current = false;
      }}
    >
      <div
        ref={container}
        tabIndex={0}
        style={{ background: "#d6d6d6" }}
        className="absolute inset-0 overflow-hidden"
      />
      {peer && <PeopleBadge instance={instance} user={peer.user} />}
    </div>
  );
};
