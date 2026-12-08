import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { Textarea } from "@short-drama/shadcnui/components/ui/textarea";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { SparklesIcon, VideoIcon } from "lucide-react";
import type { VideoGenerationNodeData } from "./type";

type VideoGenerationNodeType = BaseNode<
  VideoGenerationNodeData,
  "video-generation"
>;

export function VideoGenerationNode(props: NodeProps<VideoGenerationNodeType>) {
  const { updateNodeData } = useReactFlow<VideoGenerationNodeType>();
  const { prompt, output } = props.data;

  return (
    <BaseNodeWrapper baseNode={props}>
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-md border border-dashed">
          {output ? (
            <video
              src={output.url}
              controls
              className="nodrag max-h-full max-w-full bg-black object-contain"
            />
          ) : (
            <VideoIcon className="size-8 text-muted-foreground" />
          )}
        </div>
        <Textarea
          value={prompt ?? ""}
          onChange={(event) =>
            updateNodeData(props.id, { prompt: event.target.value })
          }
          placeholder="Describe the motion, camera and sound"
          className="nodrag nowheel max-h-24 resize-none"
        />
        {/* ACT: no generation backend yet, so the button stays disabled. */}
        <Button size="sm" className="nodrag" disabled>
          <SparklesIcon />
          Generate video
        </Button>
      </div>
    </BaseNodeWrapper>
  );
}
