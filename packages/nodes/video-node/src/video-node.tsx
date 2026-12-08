import { Fragment, useRef } from "react";
import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { showErrorToast } from "@short-drama/shadcnui/lib/show-toast";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { RefreshCwIcon, UploadIcon } from "lucide-react";
import type { VideoNodeData } from "./type";

export function VideoNode(props: NodeProps<BaseNode<VideoNodeData, "video">>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { updateNodeData } = useReactFlow<BaseNode<VideoNodeData, "video">>();
  const video = props.data.video;

  function selectFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      showErrorToast("Please choose a video file");
      return;
    }
    // ACT: object URL lives only for this page session; switch to a server upload once studio-server has one.
    updateNodeData(props.id, {
      video: { url: URL.createObjectURL(file), mimeType: file.type },
    });
  }

  return (
    <BaseNodeWrapper baseNode={props}>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(event) => {
          selectFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      <div className="flex h-full w-full flex-col gap-2">
        {!video && (
          <div className="flex h-full w-full items-center justify-center rounded-md border border-dashed">
            <Button
              variant="outline"
              size="sm"
              className="nodrag cursor-pointer"
              onClick={() => inputRef.current?.click()}
            >
              <UploadIcon />
              Upload video
            </Button>
          </div>
        )}

        {video && (
          <Fragment>
            <video
              src={video.url}
              controls
              className="nodrag min-h-0 w-full flex-1 rounded-md bg-black object-contain"
            />
            <Button
              variant="outline"
              size="sm"
              className="nodrag cursor-pointer"
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCwIcon />
              Replace
            </Button>
          </Fragment>
        )}
      </div>
    </BaseNodeWrapper>
  );
}
