import { Fragment, useState } from "react";
import { BaseNodeWrapper, type BaseNode } from "@short-drama/nodes-scaffold";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@short-drama/shadcnui/components/ui/dialog";
import { MarkdownEditor } from "@short-drama/ui";
import { MarkdownPreview } from "@short-drama/ui";
import { useReactFlow, type NodeProps } from "@xyflow/react";
import { PencilIcon } from "lucide-react";
import type { TextNodeData } from "./type";
import { showSuccessToast } from "@short-drama/shadcnui/lib/show-toast";

interface MarkdownEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValue: string;
  onSave: (markdown: string) => void;
}

function MarkdownEditorDialog({
  open,
  onOpenChange,
  initialValue,
  onSave,
}: MarkdownEditorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit text</DialogTitle>
        </DialogHeader>
        {open && (
          <MarkdownEditorDraft initialValue={initialValue} onSave={onSave} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function MarkdownEditorDraft({
  initialValue,
  onSave,
}: Pick<MarkdownEditorDialogProps, "initialValue" | "onSave">) {
  const [draft, setDraft] = useState(initialValue);

  return (
    <>
      <MarkdownEditor value={draft} onChange={setDraft} className="h-80" />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button onClick={() => onSave(draft)}>Save</Button>
      </DialogFooter>
    </>
  );
}

export function TextNode(props: NodeProps<BaseNode<TextNodeData, "text">>) {
  const [showEditor, setShowEditor] = useState(false);
  const { updateNodeData } = useReactFlow<BaseNode<TextNodeData, "text">>();

  function saveContent(markdown: string) {
    updateNodeData(props.id, { content: markdown });
    setShowEditor(false);
    showSuccessToast("Content saved successfully");
  }

  return (
    <BaseNodeWrapper baseNode={props}>
      <div className="flex h-full w-full flex-col gap-2">
        {!props.data.content && (
          <div className="w-full h-full flex items-center justify-center">
            <Button
              variant="outline"
              size="sm"
              className="nodrag cursor-pointer"
              onClick={() => setShowEditor(true)}
            >
              <PencilIcon />
              Edit
            </Button>
          </div>
        )}

        {props.data.content && (
          <Fragment>
            <MarkdownPreview
              value={props.data.content}
              className="h-full w-full overflow-auto"
            />
            <Button
              variant="outline"
              size="sm"
              className="nodrag cursor-pointer"
              onClick={() => setShowEditor(true)}
            >
              <PencilIcon />
              Edit
            </Button>
          </Fragment>
        )}
      </div>

      <MarkdownEditorDialog
        open={showEditor}
        onOpenChange={setShowEditor}
        initialValue={props.data.content ?? ""}
        onSave={saveContent}
      />
    </BaseNodeWrapper>
  );
}
