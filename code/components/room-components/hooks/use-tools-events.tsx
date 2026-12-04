// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toolHint } from "@/store/tool-hint";
import { SidebarActive, useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import {
  WEAVE_IMAGE_TOOL_ACTION_NAME,
  WEAVE_IMAGES_TOOL_ACTION_NAME,
  WeaveActionPropsChangeEvent,
} from "@inditextech/weave-sdk";
import { useIsTouchDevice } from "./use-is-touch-device";

const AddFrameHint = () => {
  const isTouchDevice = useIsTouchDevice();

  return (
    <div className="cursor-auto w-full h-auto">{`Set the frame template, background color and orientation on the right sidebar and finally ${isTouchDevice ? "tap" : "click"} on the room to add the frame.`}</div>
  );
};

export const useToolsEvents = () => {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);

  const setLoadingImage = useCollaborationRoom(
    (state) => state.setLoadingImage,
  );
  const setNodePropertiesCreateProps = useCollaborationRoom(
    (state) => state.setNodePropertiesCreateProps,
  );
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );

  const sidebarToggle = React.useCallback(
    (element: SidebarActive) => {
      setSidebarActive(element);
    },
    [setSidebarActive],
  );

  const isTouchDevice = useIsTouchDevice();

  // General event handlers
  React.useEffect(() => {
    if (!instance) return;

    const handlePropsChange = ({ props }: WeaveActionPropsChangeEvent) => {
      setNodePropertiesCreateProps(props);
    };

    const handleActiveActionChange = (action: string | undefined) => {
      if (actualAction === "commentTool" && action !== "commentTool") {
        sidebarToggle(null);
      }
    };

    instance.addEventListener("onPropsChange", handlePropsChange);
    instance.addEventListener("onActiveActionChange", handleActiveActionChange);

    return () => {
      if (instance) {
        instance.removeEventListener("onPropsChange", handlePropsChange);
        instance.removeEventListener(
          "onActiveActionChange",
          handleActiveActionChange,
        );
        instance.removeEventListener("onImageLoadStart", handlePropsChange);
        instance.removeEventListener("onImageLoadEnd", handlePropsChange);
      }
    };
  }, [
    instance,
    actualAction,
    isTouchDevice,
    sidebarToggle,
    setLoadingImage,
    setNodePropertiesCreateProps,
  ]);

  // Comment tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleStartCommentAdding = () => {
      hintId = toolHint.show(
        "Add comments",
        `${isTouchDevice ? "Tap" : "Click"} to add a comment.`,
      );
    };

    const handleFinishCommentAdding = () => {
      toolHint.dismiss(hintId);
    };

    instance.addEventListener("onStartAddingComment", handleStartCommentAdding);
    instance.addEventListener(
      "onFinishAddingComment",
      handleFinishCommentAdding,
    );

    return () => {
      if (instance) {
        instance.removeEventListener(
          "onStartAddingComment",
          handleStartCommentAdding,
        );
        instance.removeEventListener(
          "onFinishAddingComment",
          handleFinishCommentAdding,
        );
      }
    };
  }, [instance, isTouchDevice]);

  // Rectangle tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleRectangleAdding = () => {
      hintId = toolHint.show(
        "Add a rectangle",
        `${isTouchDevice ? "Tap" : "Click"} to add a fixed size rectangle or ${isTouchDevice ? "tap" : "click"} and drag to add a rectangle with a defined size.`,
      );
    };

    const handleRectangleAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleRectangleCancelled = (activeAction: string) => {
      if (activeAction !== "rectangleTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingRectangle", handleRectangleAdding);
    instance.addEventListener("onAddedRectangle", handleRectangleAdded);
    instance.addEventListener("onActiveActionChange", handleRectangleCancelled);

    return () => {
      if (!instance) {
        return;
      }

      instance.removeEventListener("onAddingRectangle", handleRectangleAdding);
      instance.removeEventListener("onAddedRectangle", handleRectangleAdded);
      instance.removeEventListener(
        "onActiveActionChange",
        handleRectangleCancelled,
      );
    };
  }, [instance, isTouchDevice]);

  // Ellipse tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleEllipseAdding = () => {
      hintId = toolHint.show(
        "Add an ellipse",
        `${isTouchDevice ? "Tap" : "Click"} to add a fixed size ellipse or ${isTouchDevice ? "tap" : "click"} and drag to add a ellipse with a defined size.`,
      );
    };

    const handleEllipseAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleEllipseCancelled = (activeAction: string) => {
      if (activeAction !== "ellipseTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingEllipse", handleEllipseAdding);
    instance.addEventListener("onAddedEllipse", handleEllipseAdded);
    instance.addEventListener("onActiveActionChange", handleEllipseCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingEllipse", handleEllipseAdding);
        instance.removeEventListener("onAddedEllipse", handleEllipseAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleEllipseCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Regular Polygon tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleRegularPolygonAdding = () => {
      hintId = toolHint.show(
        "Add a regular polygon",
        `${isTouchDevice ? "Tap" : "Click"} to add a fixed size regular polygon or ${isTouchDevice ? "tap" : "click"} and drag to add a regular polygon with a defined size.`,
      );
    };

    const handleRegularPolygonAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleRegularPolygonCancelled = (activeAction: string) => {
      if (activeAction !== "regularPolygonTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener(
      "onAddingRegularPolygon",
      handleRegularPolygonAdding,
    );
    instance.addEventListener(
      "onAddedRegularPolygon",
      handleRegularPolygonAdded,
    );
    instance.addEventListener(
      "onActiveActionChange",
      handleRegularPolygonCancelled,
    );

    return () => {
      if (instance) {
        instance.removeEventListener(
          "onAddingRegularPolygon",
          handleRegularPolygonAdding,
        );
        instance.removeEventListener(
          "onAddedRegularPolygon",
          handleRegularPolygonAdded,
        );
        instance.removeEventListener(
          "onActiveActionChange",
          handleRegularPolygonCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Polygon tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handlePolygonAdding = () => {
      hintId = toolHint.show(
        "Add a polygon",
        `Pick a shape in the sidebar, then ${isTouchDevice ? "tap" : "click"} to add it at a fixed size or ${isTouchDevice ? "tap" : "click"} and drag to define its size.`,
      );
    };

    const handlePolygonAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handlePolygonCancelled = (activeAction: string) => {
      if (activeAction !== "polygonTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingPolygon", handlePolygonAdding);
    instance.addEventListener("onAddedPolygon", handlePolygonAdded);
    instance.addEventListener("onActiveActionChange", handlePolygonCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingPolygon", handlePolygonAdding);
        instance.removeEventListener("onAddedPolygon", handlePolygonAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handlePolygonCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Star tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleStarAdding = () => {
      hintId = toolHint.show(
        "Add a star",
        `${isTouchDevice ? "Tap" : "Click"} to add a fixed size star or ${isTouchDevice ? "tap" : "click"} and drag to add a star with a defined size, movement on the x-axis defines the outer radius and movement on the y-axis defines the inner radius.`,
      );
    };

    const handleStarAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleStarCancelled = (activeAction: string) => {
      if (activeAction !== "starTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingStar", handleStarAdding);
    instance.addEventListener("onAddedStar", handleStarAdded);
    instance.addEventListener("onActiveActionChange", handleStarCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingStar", handleStarAdding);
        instance.removeEventListener("onAddedStar", handleStarAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleStarCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Color Token tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleColorTokenAdding = () => {
      hintId = toolHint.show(
        "Add a color token",
        `${isTouchDevice ? "Tap" : "Click"} to add the color token. You can select the color of the token on the right toolbar.`,
      );
    };

    const handleColorTokenAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleColorTokenCancelled = (activeAction: string) => {
      if (activeAction !== "colorTokenTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingColorToken", handleColorTokenAdding);
    instance.addEventListener("onAddedColorToken", handleColorTokenAdded);
    instance.addEventListener(
      "onActiveActionChange",
      handleColorTokenCancelled,
    );

    return () => {
      if (instance) {
        instance.removeEventListener(
          "onAddingColorToken",
          handleColorTokenAdding,
        );
        instance.removeEventListener(
          "onAddedColorToken",
          handleColorTokenAdded,
        );
        instance.removeEventListener(
          "onActiveActionChange",
          handleColorTokenCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Line tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleStrokeAdding = ({ actionName }: { actionName: string }) => {
      if (actionName === "strokeTool") {
        hintId = toolHint.show(
          "Add a stroke",
          `${isTouchDevice ? "Tap" : "Click"} and drag to paint a stroke.`,
        );
      }
    };

    const handleStrokeAdded = ({ actionName }: { actionName: string }) => {
      if (actionName === "strokeTool") {
        toolHint.dismiss(hintId);
      }
    };

    const handleStrokeCancelled = (activeAction: string) => {
      if (activeAction !== "strokeTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingStroke", handleStrokeAdding);
    instance.addEventListener("onAddedStroke", handleStrokeAdded);
    instance.addEventListener("onActiveActionChange", handleStrokeCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingStroke", handleStrokeAdding);
        instance.removeEventListener("onAddedStroke", handleStrokeAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleStrokeCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Arrow tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleArrowAdding = ({ actionName }: { actionName: string }) => {
      if (actionName === "arrowTool") {
        hintId = toolHint.show(
          "Add an arrow",
          `${isTouchDevice ? "Tap" : "Click"} and drag to paint an arrow.`,
        );
      }
    };

    const handleArrowAdded = ({ actionName }: { actionName: string }) => {
      if (actionName === "arrowTool") {
        toolHint.dismiss(hintId);
      }
    };

    const handleArrowCancelled = (activeAction: string) => {
      if (activeAction !== "arrowTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingStroke", handleArrowAdding);
    instance.addEventListener("onAddedStroke", handleArrowAdded);
    instance.addEventListener("onActiveActionChange", handleArrowCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingStroke", handleArrowAdding);
        instance.removeEventListener("onAddedStroke", handleArrowAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleArrowCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Brush tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleBrushAdding = () => {
      hintId = toolHint.show(
        "Free-hand drawing",
        `${isTouchDevice ? "Tap" : "Click"} and move to draw a stroke.`,
      );
    };

    const handleBrushAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleBrushCancelled = (activeAction: string) => {
      if (activeAction !== "brushTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingBrush", handleBrushAdding);
    instance.addEventListener("onAddedBrush", handleBrushAdded);
    instance.addEventListener("onActiveActionChange", handleBrushCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingBrush", handleBrushAdding);
        instance.removeEventListener("onAddedBrush", handleBrushAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleBrushCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Connector tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleConnectorAdding = () => {
      hintId = toolHint.show(
        "Add connector",
        `${isTouchDevice ? "Tap" : "Click"} on an element anchor to set the start point and then ${isTouchDevice ? "tap" : "click"} on another anchor to add the connector.`,
      );
    };

    const handleConnectorAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleConnectorCancelled = (activeAction: string) => {
      if (activeAction !== "connectorTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingConnector", handleConnectorAdding);
    instance.addEventListener("onAddedConnector", handleConnectorAdded);
    instance.addEventListener("onActiveActionChange", handleConnectorCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener(
          "onAddingConnector",
          handleConnectorAdding,
        );
        instance.removeEventListener("onAddedConnector", handleConnectorAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleConnectorCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Image tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleImageAdding = () => {
      hintId = toolHint.show(
        "Add an image",
        `${isTouchDevice ? "Tap" : "Click"} to add the image to the room.`,
      );
    };

    const handleImageAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleImageCancelled = (activeAction: string) => {
      if (activeAction !== WEAVE_IMAGE_TOOL_ACTION_NAME) {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingImage", handleImageAdding);
    instance.addEventListener("onAddedImage", handleImageAdded);
    instance.addEventListener("onActiveActionChange", handleImageCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingImage", handleImageAdding);
        instance.removeEventListener("onAddedImage", handleImageAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleImageCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Images tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleImagesAdding = () => {
      hintId = toolHint.show(
        "Add multiple images",
        `${isTouchDevice ? "Tap" : "Click"} to add the images to the room.`,
      );
    };

    const handleImagesAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleImagesCancelled = (activeAction: string) => {
      if (activeAction !== WEAVE_IMAGES_TOOL_ACTION_NAME) {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingImages", handleImagesAdding);
    instance.addEventListener("onAddedImages", handleImagesAdded);
    instance.addEventListener("onActiveActionChange", handleImagesCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingImages", handleImagesAdding);
        instance.removeEventListener("onAddedImages", handleImagesAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleImagesCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Video tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleVideoAdding = () => {
      hintId = toolHint.show(
        "Add a video",
        `${isTouchDevice ? "Tap" : "Click"} to add the video to the room.`,
      );
    };

    const handleVideoAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleVideoCancelled = (activeAction: string) => {
      if (activeAction !== "videoTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingVideo", handleVideoAdding);
    instance.addEventListener("onAddedVideo", handleVideoAdded);
    instance.addEventListener("onActiveActionChange", handleVideoCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingVideo", handleVideoAdding);
        instance.removeEventListener("onAddedVideo", handleVideoAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleVideoCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Text tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleTextAdding = () => {
      hintId = toolHint.show(
        "Add text",
        `${isTouchDevice ? "Tap" : "Click"} to set the text position. Then type and ${isTouchDevice ? "tap" : "click"} outside the text to confirm and add it.`,
      );
    };

    const handleTextAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleTextCancelled = (activeAction: string) => {
      if (activeAction !== "textTool" && activeAction !== "richTextTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingText", handleTextAdding);
    instance.addEventListener("onAddedText", handleTextAdded);
    instance.addEventListener("onActiveActionChange", handleTextCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingText", handleTextAdding);
        instance.removeEventListener("onAddedText", handleTextAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleTextCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);

  // Frame tool events
  React.useEffect(() => {
    if (!instance) return;

    let hintId = 0;

    const handleFrameAdding = () => {
      hintId = toolHint.show("Add a frame", <AddFrameHint />);
    };

    const handleFrameAdded = () => {
      toolHint.dismiss(hintId);
    };

    const handleFrameCancelled = (activeAction: string) => {
      if (activeAction !== "frameTool") {
        toolHint.dismiss(hintId);
      }
    };

    instance.addEventListener("onAddingFrame", handleFrameAdding);
    instance.addEventListener("onAddedFrame", handleFrameAdded);
    instance.addEventListener("onActiveActionChange", handleFrameCancelled);

    return () => {
      if (instance) {
        instance.removeEventListener("onAddingFrame", handleFrameAdding);
        instance.removeEventListener("onAddedFrame", handleFrameAdded);
        instance.removeEventListener(
          "onActiveActionChange",
          handleFrameCancelled,
        );
      }
    };
  }, [instance, isTouchDevice, setLoadingImage, setNodePropertiesCreateProps]);
};
