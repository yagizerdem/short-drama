import { Fragment, useRef } from "react";
import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { showErrorToast } from "@short-drama/shadcnui/lib/show-toast";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { RefreshCwIcon, UploadIcon } from "lucide-react";
import type { AudioNodeData } from "./type";

export function AudioNode(props: NodeProps<BaseNode<AudioNodeData, "audio">>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { updateNodeData } = useReactFlow<BaseNode<AudioNodeData, "audio">>();
  const audio = props.data.audio;

  function selectFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      showErrorToast("Please choose an audio file");
      return;
    }
    // ACT: object URL lives only for this page session; switch to a server upload once studio-server has one.
    updateNodeData(props.id, {
      audio: { url: URL.createObjectURL(file), mimeType: file.type },
    });
  }

  return (
    <BaseNodeWrapper baseNode={props}>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(event) => {
          selectFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      <div className="flex h-full w-full flex-col justify-center gap-2">
        {!audio && (
          <div className="flex h-full w-full items-center justify-center rounded-md border border-dashed">
            <Button
              variant="outline"
              size="sm"
              className="nodrag cursor-pointer"
              onClick={() => inputRef.current?.click()}
            >
              <UploadIcon />
              Upload audio
            </Button>
          </div>
        )}

        {audio && (
          <Fragment>
            <audio src={audio.url} controls className="nodrag w-full" />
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
