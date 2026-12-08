"use client";

import { ImageNode } from "@short-drama/image-node";
import { TextNode } from "@short-drama/text-node";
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
import type { Connection, NodeTypes, OnNodesChange } from "@xyflow/react";
import "@xyflow/react/style.css";
import type {
  BaseEdge,
  BaseEdgeData,
  BaseNode,
  BaseNodeData,
} from "@short-drama/nodes-shared";
import Toolbar from "./components/toolbar";
import { pushNeighbors } from "./push-neighbors";
import { useWorkflow } from "@/providers/workflow-provider";
import { useCallback } from "react";

const nodeTypes: NodeTypes = {
  text: TextNode,
  image: ImageNode,
};

const initialNodes: BaseNode<BaseNodeData>[] = [];
const initialEdges: BaseEdge<BaseEdgeData>[] = [];

export default function Workflow() {
  const { workflowSettings } = useWorkflow();
  const [nodes, setNodes] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Like useNodesState's handler, but resizing a node also pushes the nodes beside it.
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
      setEdges((oldEdges) => addEdge(connection, oldEdges));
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
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
      >
        <MiniMap />
        <Controls />
        <Background />
        <Toolbar />
      </ReactFlow>
    </div>
  );
}
