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
  fromHandle: NodeHandle,
  toNodeHandle: NodeHandle,
): NodeConnectionFeedback {
  const isValid =
    fromHandle.type === "source" &&
    toNodeHandle.type === "target" &&
    isTypeCompatible(fromHandle.dataType, toNodeHandle.dataType);

  return {
    handles: [
      { id: fromHandle.id, type: fromHandle.type },
      { id: toNodeHandle.id, type: toNodeHandle.type },
    ],
    nodeId: "",
    status: isValid ? "valid" : "invalid",
  };
}
