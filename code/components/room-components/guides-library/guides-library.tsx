// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { changeGuides } from "../hooks/guides-preference";
import { useGuidesLock } from "../hooks/guides-lock";
import { Hotkey } from "@/components/ui/hotkey";
import { toast } from "sonner";
import React from "react";
import { SidebarActive, useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { SidebarSelector } from "../sidebar-selector";
import { SidebarHeader } from "../sidebar-header";
import { HeaderAction } from "../header-action";
import { cn } from "@/lib/utils";
import { useWeave } from "@inditextech/weave-react";
import {
  Guide,
  WeaveNodesSnappingPlugin,
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
} from "@inditextech/weave-sdk";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clipboard, Eye, EyeOff, Lock, LockOpen, Trash } from "lucide-react";
import { GuidesTree, type GuidesGroup } from "./guides-tree";

type GuidesRenderData = {
  visible: boolean;
  guides: Guide[];
};

export const GuidesLibrary = () => {
  const instance = useWeave((state) => state.instance);

  const { locked, toggleLock } = useGuidesLock();

  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const setSelectedGuide = useCollaborationRoom(
    (state) => state.setSelectedGuide,
  );

  const [guides, setGuides] = React.useState<Record<string, GuidesRenderData>>(
    {},
  );

  const sidebarToggle = React.useCallback(
    (element: SidebarActive) => {
      setSidebarActive(element);
    },
    [setSidebarActive],
  );

  const handleGuidesInitialization = React.useCallback(() => {
    if (!instance) {
      return;
    }

    const snappingManager = instance.getPlugin<WeaveNodesSnappingPlugin>(
      WEAVE_NODES_SNAPPING_PLUGIN_KEY,
    );

    if (!snappingManager) {
      return;
    }

    const guidesManager = snappingManager.getGuidesManager();

    if (!guidesManager) {
      return;
    }

    const customGuides = guidesManager.getAllCustomGuides();
    const customGuidesVisible = guidesManager.getAllCustomGuidesVisible();

    const model: Record<string, GuidesRenderData> = {};
    for (const containerId in customGuides) {
      model[containerId] = {
        guides: customGuides[containerId],
        visible: customGuidesVisible[containerId] ?? false,
      };
    }

    setGuides(model);
  }, [instance]);

  const handleSelectedGuidesChange = React.useCallback(
    ({ selectedGuide }: { selectedGuide: Guide | null }) => {
      if (!instance) {
        return;
      }

      setSelectedGuide(selectedGuide);
    },
    [instance, setSelectedGuide],
  );

  const handleGuidesChange = React.useCallback(
    ({
      guides,
      visibility,
    }: {
      guides: Record<string, Guide[]>;
      visibility: Record<string, boolean>;
    }) => {
      if (!instance) {
        return;
      }

      const snappingManager = instance.getPlugin<WeaveNodesSnappingPlugin>(
        WEAVE_NODES_SNAPPING_PLUGIN_KEY,
      );

      if (!snappingManager) {
        return;
      }

      const model: Record<string, GuidesRenderData> = {};
      for (const containerId in guides) {
        model[containerId] = {
          guides: guides[containerId],
          visible: visibility?.[containerId] ?? false,
        };
      }

      setGuides(model);
    },
    [instance],
  );

  const handleGuideSelected = React.useCallback(
    ({ guide }: { guide: Guide | null }) => {
      if (!instance) {
        return;
      }

      if (guide) {
        sidebarToggle(SIDEBAR_ELEMENTS.guides);
      }

      setSelectedGuide(guide);
    },
    [],
  );

  // selecting a shape, hiding or deleting drops the selected guide without saying so
  React.useEffect(() => {
    if (!instance) return;

    const sync = () =>
      queueMicrotask(() => {
        const manager = instance
          .getPlugin<WeaveNodesSnappingPlugin>(WEAVE_NODES_SNAPPING_PLUGIN_KEY)
          ?.getGuidesManager();
        if (manager) setSelectedGuide(manager.getSelectedGuide());
      });

    instance.addEventListener("onNodesChange", sync);
    instance.addEventListener("snappingManager:onCustomGuidesChange", sync);
    return () => {
      instance.removeEventListener("onNodesChange", sync);
      instance.removeEventListener(
        "snappingManager:onCustomGuidesChange",
        sync,
      );
    };
  }, [instance, setSelectedGuide]);

  React.useEffect(() => {
    if (!instance) {
      return;
    }

    instance.addEventListener(
      "snappingManager:onInitialized",
      handleGuidesInitialization,
    );
    instance.addEventListener(
      "snappingManager:onCustomGuidesChange",
      handleGuidesChange,
    );
    instance.addEventListener(
      "snappingManager:onCustomGuideSelected",
      handleGuideSelected,
    );
    instance.addEventListener(
      "snappingManager:onCustomGuideSelectedChange",
      handleSelectedGuidesChange,
    );

    return () => {
      instance.removeEventListener(
        "snappingManager:onInitialized",
        handleGuidesInitialization,
      );
      instance.removeEventListener(
        "snappingManager:onCustomGuidesChange",
        handleGuidesChange,
      );
      instance.removeEventListener(
        "snappingManager:onCustomGuideSelected",
        handleGuideSelected,
      );
      instance.removeEventListener(
        "snappingManager:onCustomGuideSelectedChange",
        handleSelectedGuidesChange,
      );
    };
  }, [
    instance,
    handleGuidesInitialization,
    handleGuidesChange,
    handleGuideSelected,
    handleSelectedGuidesChange,
  ]);

  // The guides can be ready before this panel is, so read them when it shows too
  React.useEffect(() => {
    if (sidebarActive === SIDEBAR_ELEMENTS.guides) {
      handleGuidesInitialization();
    }
  }, [sidebarActive, handleGuidesInitialization]);

  React.useEffect(() => {
    handleGuidesInitialization();
  }, [handleGuidesInitialization]);

  const snappingManager = React.useMemo(() => {
    if (!instance) {
      return null;
    }

    return instance.getPlugin<WeaveNodesSnappingPlugin>(
      WEAVE_NODES_SNAPPING_PLUGIN_KEY,
    );
  }, [instance]);

  const anyGuidesVisible = Object.values(guides).some(
    (containerGuides) => containerGuides.visible,
  );

  const handleToggleAll = () => {
    if (!snappingManager) return;
    const manager = snappingManager.getGuidesManager();
    changeGuides(manager, () => {
      for (const [containerId, containerGuides] of Object.entries(guides)) {
        if (containerGuides.visible === anyGuidesVisible) {
          manager.toggleCustomGuides(containerId);
        }
      }
    });
  };

  const handleCopyAll = async () => {
    if (!snappingManager) return;
    const all = Object.values(
      snappingManager.getGuidesManager().getAllCustomGuides(),
    ).flat();
    if (all.length === 0) {
      toast.error("There are no guides to copy");
      return;
    }
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(
          { weave: { kind: "guides", containerKind: "all", guides: all } },
          null,
          2,
        ),
      );
      toast.success("All guides copied");
    } catch {
      toast.error("Couldn't copy guides. Try again.");
    }
  };

  const handleDeleteAll = () => {
    if (!snappingManager) return;
    const manager = snappingManager.getGuidesManager();
    const all = Object.values(manager.getAllCustomGuides()).flat();
    if (all.length === 0) {
      toast.error("There are no guides to delete");
      return;
    }
    for (const guide of all) {
      manager.deleteGuide(guide);
    }
    toast.success("All guides deleted");
  };

  const guidesToRender = React.useMemo(() => {
    if (!instance) {
      return [];
    }

    if (!snappingManager) {
      return [];
    }

    const guidesLinear = Object.entries(guides).map(
      ([containerId, containerGuides]) => {
        const isVisible = containerGuides.visible;

        const container = instance.getStage().findOne(`#${containerId}`);
        const horizontalGuides = containerGuides.guides.filter(
          (guide) => guide.orientation === "H",
        );
        const verticalGuides = containerGuides.guides.filter(
          (guide) => guide.orientation === "V",
        );
        return {
          isVisible,
          container,
          containerId,
          horizontalGuides,
          verticalGuides,
        };
      },
    );

    guidesLinear.sort((a, b) => {
      if (a.containerId === "mainLayer") return -1;
      if (b.containerId === "mainLayer") return 1;
      return a.containerId.localeCompare(b.containerId);
    });

    return guidesLinear;
  }, [instance, snappingManager, guides]);

  const treeGroups = React.useMemo<GuidesGroup[]>(
    () =>
      guidesToRender.map((group) => {
        const isRoom = group.containerId === "mainLayer";
        return {
          containerId: group.containerId,
          title: isRoom
            ? "Room"
            : group.container?.getAttrs().title || group.containerId,
          isVisible: group.isVisible,
          isFrame: !isRoom,
          guides: [...group.horizontalGuides, ...group.verticalGuides],
        };
      }),
    [guidesToRender],
  );

  return (
    <>
      <div
        className={cn("w-full h-full", {
          ["hidden pointer-events-none"]:
            sidebarActive !== SIDEBAR_ELEMENTS.guides,
          ["flex flex-col pointer-events-auto"]:
            sidebarActive === SIDEBAR_ELEMENTS.guides,
        })}
      >
        <SidebarHeader
          actions={
            <>
              <HeaderAction
                icon={locked ? <Lock /> : <LockOpen />}
                ariaLabel="Lock guides"
                label={locked ? "Unlock guides" : "Lock guides"}
                pressed={locked}
                aria-pressed={locked}
                onClick={toggleLock}
              />
              <HeaderAction
                icon={anyGuidesVisible ? <EyeOff /> : <Eye />}
                ariaLabel={
                  anyGuidesVisible ? "Hide all guides" : "Show all guides"
                }
                label={anyGuidesVisible ? "Hide all guides" : "Show all guides"}
                disabled={guidesToRender.length === 0}
                onClick={handleToggleAll}
              />
              <HeaderAction
                icon={<Clipboard />}
                ariaLabel="Copy all guides to clipboard"
                label="Copy all guides to clipboard"
                disabled={guidesToRender.length === 0}
                onClick={handleCopyAll}
              />
              <HeaderAction
                icon={<Trash />}
                ariaLabel="Delete all guides"
                label="Delete all guides"
                // the library still deletes what the application asks it to
                disabled={locked || guidesToRender.length === 0}
                onClick={handleDeleteAll}
              />
            </>
          }
        >
          <SidebarSelector title="Guides" />
        </SidebarHeader>
        {guidesToRender.length === 0 && (
          <div className="w-full py-[32px] px-[24px] flex flex-col justify-center items-center text-sm text-center font-inter font-light">
            <b className="font-normal text-sm">No guides created</b>
            <span className="text-xs">
              Add a horizontal guide by pressing{" "}
              <Hotkey keys={["G", "H"]} className="text-xs opacity-100" />
              <br />
              or a vertical guide by pressing{" "}
              <Hotkey keys={["G", "V"]} className="text-xs opacity-100" />
            </span>
          </div>
        )}
        {guidesToRender.length > 0 && (
          <ScrollArea className="w-full flex-1 min-h-0">
            <div className="w-full py-[4px]">
              <GuidesTree groups={treeGroups} locked={locked} />
            </div>
          </ScrollArea>
        )}
        {locked && guidesToRender.length > 0 && (
          <p className="border-t border-[#e5e5e5] px-[12px] py-[10px] font-inter text-xs text-[#555]">
            Guides are locked. You can read them, not change them.
          </p>
        )}
      </div>
    </>
  );
};
