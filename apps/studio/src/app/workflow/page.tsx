"use client";

import { useCallback, useEffect, useState } from "react";
import { TextNode } from "@short-drama/text-node";
import type { TextNodeData } from "@short-drama/text-node";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  addEdge,
  useNodesState,
  OnConnect,
  Connection,
  Position,
} from "@xyflow/react";
import "@xyflow/react/style.css";
import Toolbar from "./components/toolbar";
import type { BaseEdge, NodeKind } from "@short-drama/nodes-shared";
import { useWorkflow } from "@/providers/workflow-provider";

export default function Workflow() {
  const {
    workflowSettings,
    nodes,
    setNodes,
    onNodesChange,
    onEdgesChange,
    edges,
    setEdges,
  } = useWorkflow();

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((oldEdges) => addEdge(connection, oldEdges));
    },
    [setEdges],
  );

  const nodeTypes = {
    text: TextNode,
  };

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        panOnDrag={workflowSettings.tool === "hand"}
        selectionOnDrag={workflowSettings.tool === "select"}
        nodeTypes={nodeTypes}
      >
        <MiniMap />
        <Controls />
        <Background />
        <Toolbar />
      </ReactFlow>
    </div>
  );
}
