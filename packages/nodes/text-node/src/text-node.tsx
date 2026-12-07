import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-shared";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@short-drama/shadcnui/components/ui/card";
import { type NodeProps } from "@xyflow/react";
import type { TextNodeData } from "./type";

export function TextNode(props: NodeProps<BaseNode<TextNodeData, "text">>) {
  return (
    <BaseNodeWrapper>
      <div>text node</div>
    </BaseNodeWrapper>
  );
}
