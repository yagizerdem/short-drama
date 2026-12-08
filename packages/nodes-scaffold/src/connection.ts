import type { Connection } from "@xyflow/react";
import type { BaseNode, BaseNodeData } from "./base-node";

export type NodeDataType =
  | "STRING"
  | "INT"
  | "FLOAT"
  | "BOOLEAN"
  | "IMAGE"
  | "MASK"
  | "LATENT"
  | "AUDIO"
  | "VIDEO"
  | "FILE"
  | "MODEL"
  | "CLIP"
  | "VAE"
  | "CONDITIONING"
  | "*"
  | (string & {});

export type NodeHandle = {
  id: string;
  type: "source" | "target";
  dataType: NodeDataType | NodeDataType[];
  label?: string;
};

export type NodeConnectionFeedback = {
  nodeId: string;
  handles: Pick<NodeHandle, "id" | "type">[];
  status: "valid" | "invalid";
};

function getDataTypes(dataType: NodeHandle["dataType"]) {
  const types = Array.isArray(dataType) ? dataType : [dataType];
  return types
    .flatMap((type) => type.split(","))
    .map((type) => type.trim())
    .filter(Boolean);
}

export function isTypeCompatible(
  sourceType: NodeHandle["dataType"],
  targetType: NodeHandle["dataType"],
) {
  const sourceTypes = getDataTypes(sourceType);
  const targetTypes = getDataTypes(targetType);
  return (
    sourceTypes.length > 0 &&
    targetTypes.length > 0 &&
    (sourceTypes.includes("*") ||
      targetTypes.includes("*") ||
      sourceTypes.some((type) => targetTypes.includes(type)))
  );
}

export function validateConnection(
  connection: Connection,
  sourceNode: BaseNode<BaseNodeData>,
  targetNode: BaseNode<BaseNodeData>,
): boolean {
  if (connection.source === connection.target) return false;

  const source = sourceNode.data.handles.find(
    (h) => h.id === connection.sourceHandle && h.type === "source",
  );
  const target = targetNode.data.handles.find(
    (h) => h.id === connection.targetHandle && h.type === "target",
  );

  return (
    !!source && !!target && isTypeCompatible(source.dataType, target.dataType)
  );
}
