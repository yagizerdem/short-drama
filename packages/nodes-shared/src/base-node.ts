import type { Edge, Node } from "@xyflow/react";

export type NodeKind = "text" | "image" | "video" | "audio";

export type BaseNodeData = {
  [key: string]: unknown;
  nodeKind: NodeKind;
  title: string;
};

export type BaseEdgeData = {
  [key: string]: unknown;
};

export type BaseNode<
  TData extends BaseNodeData,
  TKind extends NodeKind = NodeKind,
> = Node<TData, TKind>;

export type BaseEdge<TData extends BaseEdgeData> = Edge<TData>;
