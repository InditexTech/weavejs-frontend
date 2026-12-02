// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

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
import { Badge } from "@/components/ui/badge";
import { Clipboard, Eye, EyeOff, Trash } from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { GuideItem } from "./guide-item";

type GuidesRenderData = {
  visible: boolean;
  guides: Guide[];
};

export const GuidesLibrary = () => {
  const instance = useWeave((state) => state.instance);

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
    for (const [containerId, containerGuides] of Object.entries(guides)) {
      if (containerGuides.visible === anyGuidesVisible) {
        manager.toggleCustomGuides(containerId);
      }
    }
  };

  const handleCopyAll = async () => {
    if (!snappingManager) return;
    const all = Object.values(
      snappingManager.getGuidesManager().getAllCustomGuides(),
    ).flat();
    if (all.length === 0) {
      toast.error("No guides to copy");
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
      toast.success("All guides copied to clipboard");
    } catch {
      toast.error("Failed to copy guides to clipboard, please try again");
    }
  };

  const handleDeleteAll = () => {
    if (!snappingManager) return;
    const manager = snappingManager.getGuidesManager();
    const all = Object.values(manager.getAllCustomGuides()).flat();
    if (all.length === 0) {
      toast.error("No guides to delete");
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
                disabled={guidesToRender.length === 0}
                onClick={handleDeleteAll}
              />
            </>
          }
        >
          <SidebarSelector title="Guides" />
        </SidebarHeader>
        {guidesToRender.length === 0 && (
          <div className="w-full py-[32px] px-[24px] flex flex-col justify-center items-center text-sm text-center font-inter font-light">
            <b className="font-normal text-[14px]">No guides created</b>
            <span className="text-[12px]">
              Add a horizontal guide by pressing{" "}
              <KbdGroup>
                <Kbd>G</Kbd>
                <Kbd>H</Kbd>
              </KbdGroup>
              <br />
              or a vertical guide by pressing{" "}
              <KbdGroup>
                <Kbd>G</Kbd>
                <Kbd>V</Kbd>
              </KbdGroup>
            </span>
          </div>
        )}
        {guidesToRender.length > 0 && (
          <ScrollArea className="w-full flex-1 min-h-0">
            <div className="flex flex-col justify-start items-start gap-6 w-full p-[12px]">
              {guidesToRender.map((containerGuides) => {
                return (
                  <div
                    key={containerGuides.containerId}
                    className="w-full bg-light-background-1 flex flex-col justify-start items-start gap-1"
                  >
                    <div className="w-full flex gap-2 justify-between items-center">
                      <div className="flex gap-2 justify-start items-center">
                        <Badge variant="secondary" className="font-mono">
                          {containerGuides.container?.getAttrs().nodeType ??
                            "-"}
                        </Badge>
                        <div className="font-light text-base">
                          {containerGuides.containerId === "mainLayer" &&
                            "Room"}
                          {containerGuides.containerId !== "mainLayer" &&
                            (containerGuides.container?.getAttrs().title ||
                              containerGuides.containerId)}
                        </div>
                      </div>
                    </div>
                    <div className="w-full h-[0.5px] bg-[#c9c9c9] mt-2" />
                    {containerGuides.horizontalGuides.length > 0 && (
                      <>
                        <div className="w-full flex gap-2 justify-between items-center mt-2">
                          <div className="font-sans text-sm">Horizontal</div>
                        </div>
                        <div className="w-full flex flex-col gap-1 justify-start items-start mt-2">
                          {containerGuides.horizontalGuides.map((guide) => {
                            return (
                              <GuideItem key={guide.guideId} guide={guide} />
                            );
                          })}
                        </div>
                      </>
                    )}
                    {containerGuides.verticalGuides.length > 0 && (
                      <>
                        <div className="w-full flex gap-2 justify-between items-center mt-2">
                          <div className="font-sans text-sm">Vertical</div>
                        </div>
                        <div className="w-full flex flex-col gap-1 justify-start items-start mt-2">
                          {containerGuides.verticalGuides.map((guide) => {
                            return (
                              <GuideItem key={guide.guideId} guide={guide} />
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </div>
    </>
  );
};
