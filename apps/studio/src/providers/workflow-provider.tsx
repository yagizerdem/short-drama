"use client"

import { useEdgesState, useNodesState } from "@xyflow/react"
import type { OnEdgesChange, OnNodesChange } from "@xyflow/react"
import { createContext, useContext, useState } from "react"
import type { BaseEdge, BaseEdgeData, BaseNode, BaseNodeData } from "@short-drama/nodes-shared"

export type Tool = "select" | "hand"

export type WorkflowSettings = {
  tool: Tool
}

type WorkflowProviderState = {
  workflowSettings: WorkflowSettings
  setWorkflowSettings: React.Dispatch<React.SetStateAction<WorkflowSettings>>
  nodes: BaseNode<BaseNodeData>[]
  setNodes: React.Dispatch<React.SetStateAction<BaseNode<BaseNodeData>[]>>
  onNodesChange: OnNodesChange<BaseNode<BaseNodeData>>
  edges: BaseEdge<BaseEdgeData>[]
  setEdges: React.Dispatch<React.SetStateAction<BaseEdge<BaseEdgeData>[]>>
  onEdgesChange: OnEdgesChange<BaseEdge<BaseEdgeData>>
}


// undefined default so useWorkflow can detect a missing provider
const WorkflowProviderContext = createContext<WorkflowProviderState | undefined>(undefined)

type WorkflowProviderProps = {
  children: React.ReactNode
}

const initialNodes: BaseNode<BaseNodeData>[] = []
const initialEdges: BaseEdge<BaseEdgeData>[] = []

export function WorkflowProvider({ children }: WorkflowProviderProps) {
  const [workflowSettings, setWorkflowSettings] = useState<WorkflowSettings>({ tool: "select" })
  const [nodes, setNodes, onNodesChange] = useNodesState<BaseNode<BaseNodeData>>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<BaseEdge<BaseEdgeData>>(initialEdges);

  const value: WorkflowProviderState = {
    workflowSettings,
    setWorkflowSettings,
    nodes,
    setNodes,
    onNodesChange,
    edges,
    setEdges,
    onEdgesChange
  }

  return (
    <WorkflowProviderContext.Provider value={value}>
      {children}
    </WorkflowProviderContext.Provider>
  )
}

export const useWorkflow = () => {
  const context = useContext(WorkflowProviderContext)

  if (context === undefined)
    throw new Error("useWorkflow must be used within a WorkflowProvider")

  return context
}
