// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { PenBar } from "@/components/room-components/overlay/pen-bar";
import React from "react";
import { cn } from "@/lib/utils";
import { useWeave, useWeaveEvents } from "@inditextech/weave-react";
import {
  WEAVE_INSTANCE_STATUS,
  WEAVE_STORE_CONNECTION_STATUS,
} from "@inditextech/weave-types";
import { Tools } from "../overlays/tools";
import {
  WeaveStageZoomPlugin,
  WEAVE_MEASURE_NODE_TYPE,
} from "@inditextech/weave-sdk";
import type Konva from "konva";
import { useStandaloneUseCase } from "../../store/store";
import { NodeToolbar } from "../overlays/node-toolbar";
import { MeasureDefinitionDialog } from "../overlays/measure-definition";
import { MeasureDirectionBar } from "@/components/room-components/measures/measure-direction-bar";
import { useMeasureScale } from "../../hooks/use-measure-scale";
import { getMeasures } from "../../utils/measure";

export const ImageCanvasLayout = () => {
  const instance = useWeave((state) => state.instance);
  const roomLoaded = useWeave((state) => state.room.loaded);
  const status = useWeave((state) => state.status);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const exporting = useStandaloneUseCase((state) => state.actions.exporting);
  const saving = useStandaloneUseCase((state) => state.actions.saving);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const setMeasureUnit = useStandaloneUseCase((state) => state.setMeasureUnit);
  const setMeasureId = useStandaloneUseCase((state) => state.setMeasureId);
  const setMeasurementDefinitionOpen = useStandaloneUseCase(
    (state) => state.setMeasurementDefinitionOpen,
  );
  const setSidebarVisible = useStandaloneUseCase(
    (state) => state.setSidebarVisible,
  );

  useWeaveEvents();

  const [loaded, setLoaded] = React.useState(false);

  const measureUnit = useStandaloneUseCase((state) => state.measurement.unit);
  useMeasureScale(loaded ? (measureUnit ?? "") : "");

  React.useEffect(() => {
    setSidebarVisible(false);
  }, [managingImageId, setSidebarVisible]);

  React.useEffect(() => {
    if (!instance) return;

    if (status !== WEAVE_INSTANCE_STATUS.RUNNING) return;

    if (!roomLoaded) return;

    if (!managingImageId) return;

    if (status === WEAVE_INSTANCE_STATUS.RUNNING) {
      const stageZoomPlugin =
        instance.getPlugin<WeaveStageZoomPlugin>("stageZoom");

      if (stageZoomPlugin) {
        stageZoomPlugin.fitToNodes([managingImageId]);
      }
    }
  }, [instance, status, managingImageId, roomLoaded]);

  React.useEffect(() => {
    if (!instance) return;

    const actualSavedConfig = JSON.parse(
      sessionStorage.getItem(
        `weave.js_standalone_${instanceId}_${managingImageId}_config`,
      ) || "{}",
    );

    if (!loaded && !actualSavedConfig.measurement) {
      sessionStorage.setItem(
        `weave.js_standalone_${instanceId}_${managingImageId}_config`,
        JSON.stringify({
          ...actualSavedConfig,
          measurement: {
            unit: "cms",
          },
        }),
      );

      setLoaded(true);
      return;
    }

    if (!loaded && actualSavedConfig.measurement) {
      setLoaded(true);
    }
  }, [instance, instanceId, managingImageId, loaded]);

  React.useEffect(() => {
    if (!loaded) return;

    if (!instance) return;

    const actualSavedConfig = JSON.parse(
      sessionStorage.getItem(
        `weave.js_standalone_${instanceId}_${managingImageId}_config`,
      ) || "{}",
    );

    setMeasureUnit(actualSavedConfig.measurement.unit || "cms");
  }, [instance, instanceId, managingImageId, loaded, setMeasureUnit]);

  React.useEffect(() => {
    if (!instance) return;

    // a line drawn while there is no reference asks for its real length
    const defineMeasureHandler = (node: Konva.Node) => {
      if (
        node.getAttrs().nodeType !== WEAVE_MEASURE_NODE_TYPE ||
        instance.getActiveAction() !== "measureTool"
      ) {
        return;
      }

      const hasReference = getMeasures(instance.getStage()).some(
        (measure) => measure.getAttr("realMeasure") !== undefined,
      );

      if (!hasReference) {
        setMeasureId(node.getAttrs().id as string);
        setMeasurementDefinitionOpen(true);
      }
    };

    instance.addEventListener("onNodeRenderedAdded", defineMeasureHandler);

    return () => {
      instance.removeEventListener("onNodeRenderedAdded", defineMeasureHandler);
    };
  }, [
    instance,
    instanceId,
    managingImageId,
    setMeasureId,
    setMeasurementDefinitionOpen,
  ]);

  return (
    <>
      <div
        id="weave"
        tabIndex={0}
        style={{
          background: "#d6d6d6",
        }}
        className={cn("w-full h-full overflow-hidden", {
          ["pointer-events-none"]:
            weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
            status !== WEAVE_INSTANCE_STATUS.RUNNING ||
            !roomLoaded,
          ["pointer-events-auto"]:
            status === WEAVE_INSTANCE_STATUS.RUNNING && roomLoaded,
        })}
      ></div>
      <NodeToolbar />
      <div className="absolute top-0 left-0 right-0 bottom-0 shadow-[inset_0_2px_6px_rgba(0,0,0,0.10)] pointer-events-none"></div>
      {weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTED && (
        <>
          <Tools />
          <PenBar />
          <div className="absolute left-0 right-0 bottom-[8px] z-[11] pointer-events-none">
            <MeasureDirectionBar
              onStart={(direction) =>
                instance?.triggerAction("measureTool", { direction })
              }
            />
          </div>
          {exporting && (
            <div className="absolute top-0 left-0 right-0 bottom-0 w-full h-full bg-black/20 flex flex-col justify-center items-center">
              <div className="flex flex-col gap-1 justify-center items-center bg-white p-5">
                <div className="font-inter text-xl">Exporting</div>
              </div>
            </div>
          )}
          {saving && (
            <div className="absolute top-0 left-0 right-0 bottom-0 w-full h-full bg-black/20 flex flex-col justify-center items-center">
              <div className="flex flex-col gap-1 justify-center items-center bg-white p-5">
                <div className="font-inter text-xl">Saving</div>
              </div>
            </div>
          )}
          <MeasureDefinitionDialog />
        </>
      )}
    </>
  );
};
