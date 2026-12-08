import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { Checkbox } from "@short-drama/shadcnui/components/ui/checkbox";
import { Label } from "@short-drama/shadcnui/components/ui/label";
import { Textarea } from "@short-drama/shadcnui/components/ui/textarea";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { FilmIcon, PlayIcon } from "lucide-react";
import type { FrameAnalysisNodeData } from "./type";

type FrameAnalysisNodeType = BaseNode<FrameAnalysisNodeData, "frame-analysis">;

export function FrameAnalysisNode(props: NodeProps<FrameAnalysisNodeType>) {
  const { updateNodeData } = useReactFlow<FrameAnalysisNodeType>();
  const { aiAnalysis = false, focus } = props.data;

  return (
    <BaseNodeWrapper baseNode={props}>
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-center text-xs text-muted-foreground">
          <FilmIcon className="size-8" />
          Connect a video to split it into shots
        </div>
        <Label className="nodrag text-xs">
          <Checkbox
            checked={aiAnalysis}
            onCheckedChange={(checked) =>
              updateNodeData(props.id, { aiAnalysis: checked })
            }
          />
          AI shot analysis
        </Label>
        {aiAnalysis && (
          <Textarea
            value={focus ?? ""}
            onChange={(event) =>
              updateNodeData(props.id, { focus: event.target.value })
            }
            placeholder="What should the analysis focus on?"
            className="nodrag nowheel max-h-20 resize-none"
          />
        )}
        {/* ACT: no analysis backend yet, so the button stays disabled. */}
        <Button size="sm" className="nodrag" disabled>
          <PlayIcon />
          Start analysis
        </Button>
      </div>
    </BaseNodeWrapper>
  );
}
