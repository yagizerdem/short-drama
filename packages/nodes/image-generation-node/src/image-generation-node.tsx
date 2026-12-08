import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { Textarea } from "@short-drama/shadcnui/components/ui/textarea";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { ImageIcon, SparklesIcon } from "lucide-react";
import type { ImageGenerationNodeData } from "./type";

type ImageGenerationNodeType = BaseNode<
  ImageGenerationNodeData,
  "image-generation"
>;

export function ImageGenerationNode(props: NodeProps<ImageGenerationNodeType>) {
  const { updateNodeData } = useReactFlow<ImageGenerationNodeType>();
  const { prompt, output } = props.data;

  return (
    <BaseNodeWrapper baseNode={props}>
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-md border border-dashed">
          {output ? (
            <img
              src={output.url}
              alt={props.data.title}
              draggable={false}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <ImageIcon className="size-8 text-muted-foreground" />
          )}
        </div>
        <Textarea
          value={prompt ?? ""}
          onChange={(event) =>
            updateNodeData(props.id, { prompt: event.target.value })
          }
          placeholder="Describe the image"
          className="nodrag nowheel max-h-24 resize-none"
        />
        {/* ACT: no generation backend yet, so the button stays disabled. */}
        <Button size="sm" className="nodrag" disabled>
          <SparklesIcon />
          Generate image
        </Button>
      </div>
    </BaseNodeWrapper>
  );
}
