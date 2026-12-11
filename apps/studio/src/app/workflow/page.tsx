"use client";

import { AudioGenerationNode } from "@short-drama/audio-generation-node";
import { AudioNode } from "@short-drama/audio-node";
import { FrameAnalysisNode } from "@short-drama/frame-analysis-node";
import { ImageGenerationNode } from "@short-drama/image-generation-node";
import { ImageNode } from "@short-drama/image-node";
import { PrevisNode } from "@short-drama/previs-node";
import { TextNode } from "@short-drama/text-node";
import { VideoGenerationNode } from "@short-drama/video-generation-node";
import { VideoNode } from "@short-drama/video-node";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  Panel,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
} from "@xyflow/react";
import type {
  Connection,
  EdgeTypes,
  NodeTypes,
  OnNodesChange,
} from "@xyflow/react";
import "@xyflow/react/style.css";
import {
  DeletableEdge,
  validateConnection,
  type BaseEdge,
  type BaseEdgeData,
  type BaseNode,
  type BaseNodeData,
} from "@short-drama/nodes-scaffold";
import Toolbar from "./components/toolbar";
import { pushNeighbors } from "./push-neighbors";
import { useWorkflow } from "@/providers/workflow-provider";
import { useCallback, useEffect } from "react";
import {
  useCanvasAutosave,
  type CanvasSaveStatus,
} from "@/app/workflow/use-canvas-autosave";

const nodeTypes: NodeTypes = {
  text: TextNode,
  image: ImageNode,
  video: VideoNode,
  audio: AudioNode,
  "image-generation": ImageGenerationNode,
  "video-generation": VideoGenerationNode,
  "audio-generation": AudioGenerationNode,
  "frame-analysis": FrameAnalysisNode,
  previs: PrevisNode,
};

// Overriding "default" gives every edge the delete button without setting a type on each one.
const edgeTypes: EdgeTypes = {
  default: DeletableEdge,
};

const initialNodes: BaseNode<BaseNodeData>[] = [];
const initialEdges: BaseEdge<BaseEdgeData>[] = [];

// ACT: a single canvas file until projects exist; derive the path from the open project then.
const canvasPath = "canvases/default.json";

const saveStatusLabels: Record<CanvasSaveStatus, string> = {
  loading: "Loading…",
  saving: "Saving…",
  saved: "Saved",
  error: "Not saved",
  conflict: "Changed elsewhere, reload",
};

export default function Workflow() {
  const { workflowSettings } = useWorkflow();
  const [nodes, setNodes] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { getNodes } = useReactFlow<BaseNode<BaseNodeData>>();
  const { status, scheduleSave } = useCanvasAutosave({
    path: canvasPath,
    setNodes,
    setEdges,
  });

  // Fires on every node/edge update (selection included); the save itself skips unchanged content.
  useEffect(() => {
    scheduleSave();
  }, [nodes, edges, scheduleSave]);

  const onNodesChange: OnNodesChange<BaseNode<BaseNodeData>> = useCallback(
    (changes) => {
      setNodes((previous) =>
        pushNeighbors(
          changes.getByType("dimensions"),
          previous,
          changes.applyTo(previous),
        ),
      );
    },
    [setNodes],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const nodes = getNodes();
      const fromNode = nodes.find((node) => node.id === connection.source);
      const toNode = nodes.find((node) => node.id === connection.target);
      if (!fromNode || !toNode) {
        return;
      }
      const flag = validateConnection(connection, fromNode, toNode);
      if (flag) {
        setEdges((oldEdges) => addEdge(connection, oldEdges));
      }
    },
    [setEdges],
  );

  console.log(nodes, edges);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        panOnDrag={workflowSettings.tool === "hand"}
        selectionOnDrag={workflowSettings.tool === "select"}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onMoveEnd={scheduleSave}
        connectionLineStyle={{
          stroke: "var(--chart-2)",
          strokeWidth: 3,
          strokeDasharray: "6 4",
        }}
      >
        <MiniMap />
        <Controls />
        <Background />
        <Toolbar />
        <Panel
          position="top-right"
          className="text-xs text-muted-foreground"
          aria-live="polite"
        >
          {saveStatusLabels[status]}
        </Panel>
      </ReactFlow>
    </div>
  );
}
