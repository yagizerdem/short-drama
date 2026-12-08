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
import { useCallback } from "react";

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

export default function Workflow() {
  const { workflowSettings } = useWorkflow();
  const [nodes, setNodes] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { getNodes } = useReactFlow<BaseNode<BaseNodeData>>();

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
      const fromHandle = fromNode.data.handles.find(
        (handle) =>
          handle.id === connection.sourceHandle && handle.type === "source",
      );
      const toHandle = toNode.data.handles.find(
        (handle) =>
          handle.id === connection.targetHandle && handle.type === "target",
      );

      if (!fromHandle || !toHandle) {
        return;
      }

      const response = validateConnection(fromHandle, toHandle);

      if (response.status === "valid") {
        setEdges((oldEdges) => addEdge(connection, oldEdges));
      }
    },
    [setEdges],
  );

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
      </ReactFlow>
    </div>
  );
}
