import { Fragment, useRef, useState, type DragEvent } from "react";
import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { cn } from "@short-drama/shadcnui/lib/utils";
import {
  showErrorToast,
  showSuccessToast,
} from "@short-drama/shadcnui/lib/show-toast";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { ImageUpIcon, RefreshCwIcon } from "lucide-react";
import type { ImageNodeData } from "./type";

type UploadedImage = NonNullable<ImageNodeData["image"]>;

// No upload endpoint yet: the image is kept in node data as a data URL.
function readImageFile(file: File): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const url = reader.result as string;
      const img = new Image();
      img.onload = () =>
        resolve({
          url,
          mimeType: file.type,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      img.onerror = () => reject(new Error("Could not decode image"));
      img.src = url;
    };
    reader.readAsDataURL(file);
  });
}

export function ImageNode(props: NodeProps<BaseNode<ImageNodeData, "image">>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { updateNodeData } = useReactFlow<BaseNode<ImageNodeData, "image">>();
  const image = props.data.image;

  async function uploadFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showErrorToast("Please choose an image file");
      return;
    }
    try {
      const uploaded = await readImageFile(file);
      updateNodeData(props.id, { image: uploaded });
      showSuccessToast("Image uploaded successfully");
    } catch {
      showErrorToast("Image could not be loaded");
    }
  }

  function openFilePicker() {
    inputRef.current?.click();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    void uploadFile(event.dataTransfer.files[0]);
  }

  return (
    <BaseNodeWrapper baseNode={props}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          void uploadFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      <div
        className="flex h-full w-full flex-col gap-2"
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {!image && (
          <div
            className={cn(
              "flex h-full w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed text-muted-foreground transition-colors",
              isDragging && "border-primary bg-muted",
            )}
          >
            <Button
              variant="outline"
              size="sm"
              className="nodrag cursor-pointer"
              onClick={openFilePicker}
            >
              <ImageUpIcon />
              Upload
            </Button>
          </div>
        )}

        {image && (
          <Fragment>
            <div
              className={cn(
                "flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-md",
                isDragging && "ring-2 ring-primary",
              )}
            >
              <img
                src={image.url}
                alt={props.data.title}
                draggable={false}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="nodrag cursor-pointer"
              onClick={openFilePicker}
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
