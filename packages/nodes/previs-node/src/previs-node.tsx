import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { type NodeProps } from "@xyflow/react";
import { BoxIcon, ExternalLinkIcon } from "lucide-react";
import type { PrevisNodeData } from "./type";

export function PrevisNode(
  props: NodeProps<BaseNode<PrevisNodeData, "previs">>,
) {
  return (
    <BaseNodeWrapper baseNode={props}>
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-center text-xs text-muted-foreground">
          <BoxIcon className="size-8" />
          Block out a 3D scene, stage the actors and export a storyboard
        </div>
        {/* ACT: the 3D scene editor is not built yet, so the button stays disabled. */}
        <Button size="sm" className="nodrag" disabled>
          <ExternalLinkIcon />
          Open scene editor
        </Button>
      </div>
    </BaseNodeWrapper>
  );
}
