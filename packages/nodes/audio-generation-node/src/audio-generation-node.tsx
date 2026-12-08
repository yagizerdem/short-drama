import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { Textarea } from "@short-drama/shadcnui/components/ui/textarea";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { AudioLinesIcon, SparklesIcon } from "lucide-react";
import type { AudioGenerationNodeData } from "./type";

type AudioGenerationNodeType = BaseNode<
  AudioGenerationNodeData,
  "audio-generation"
>;

export function AudioGenerationNode(props: NodeProps<AudioGenerationNodeType>) {
  const { updateNodeData } = useReactFlow<AudioGenerationNodeType>();
  const { prompt, output } = props.data;

  return (
    <BaseNodeWrapper baseNode={props}>
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-md border border-dashed px-2">
          {output ? (
            <audio src={output.url} controls className="nodrag w-full" />
          ) : (
            <AudioLinesIcon className="size-8 text-muted-foreground" />
          )}
        </div>
        <Textarea
          value={prompt ?? ""}
          onChange={(event) =>
            updateNodeData(props.id, { prompt: event.target.value })
          }
          placeholder="Text to speak or the sound to create"
          className="nodrag nowheel max-h-24 resize-none"
        />
        {/* ACT: no generation backend yet, so the button stays disabled. */}
        <Button size="sm" className="nodrag" disabled>
          <SparklesIcon />
          Generate audio
        </Button>
      </div>
    </BaseNodeWrapper>
  );
}
