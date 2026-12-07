import type { ReactNode } from "react";
import type { NodeProps } from "@xyflow/react";
import {
  AudioLinesIcon,
  ImageIcon,
  TypeIcon,
  VideoIcon,
  ScalingIcon,
  RefreshCwIcon,
  TrashIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@short-drama/shadcnui/components/ui/card";
import { cn } from "@short-drama/shadcnui/lib/utils";
import type { BaseNode, BaseNodeData, NodeKind } from "./base-node";
import { memo, useState } from "react";
import {
  Handle,
  Position,
  NodeResizeControl,
  useReactFlow,
} from "@xyflow/react";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@short-drama/shadcnui/components/ui/dialog";

export const nodeKindIcons: Record<NodeKind, LucideIcon> = {
  text: TypeIcon,
  image: ImageIcon,
  video: VideoIcon,
  audio: AudioLinesIcon,
};

interface DeleteNodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeTitle: string;
  onConfirm: () => void;
}

function DeleteNodeDialog({
  open,
  onOpenChange,
  nodeTitle,
  onConfirm,
}: DeleteNodeDialogProps) {
  return (
    // Dialog, not AlertDialog: AlertDialog can't be closed by clicking outside it
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete node?</DialogTitle>
          <DialogDescription>
            &quot;{nodeTitle}&quot; and its connections will be removed. This
            can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button variant="destructive" onClick={onConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// `!` because React Flow's own handle CSS is unlayered and would otherwise win over Tailwind utilities.
const handleClassName =
  "size-3! rounded-full! border-2! border-primary! bg-background! transition-transform hover:scale-125";

interface BaseNodeWrapperProps<T extends BaseNodeData> {
  className?: string;
  children: ReactNode;
  baseNode: NodeProps<BaseNode<T>>;
}

export function BaseNodeWrapper<T extends BaseNodeData = BaseNodeData>({
  baseNode,
  className,
  children,
}: BaseNodeWrapperProps<T>) {
  const Icon = nodeKindIcons[baseNode.type];
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const { deleteElements } = useReactFlow();

  function deleteNode() {
    void deleteElements({ nodes: [{ id: baseNode.id }] });
    setShowDeleteModal(false);
  }

  return (
    <div className="relative h-full w-full">
      <NodeResizeControl
        className="bg-transparent bg-none"
        minWidth={100}
        minHeight={50}
      >
        <ScalingIcon />
      </NodeResizeControl>
      <header className="absolute bottom-full left-0 mb-1.5 flex w-full flex-row items-end justify-between gap-2">
        {baseNode.data.title && (
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Icon className="size-3.5 shrink-0" />
            <span className="truncate">{baseNode.data.title}</span>
          </div>
        )}
        <div className="nodrag w-fit h-fit gap-2 flex flex-row">
          <Button size="sm" variant="outline" className="cursor-pointer p-1">
            <RefreshCwIcon />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="cursor-pointer p-1"
            onClick={() => setShowDeleteModal(true)}
          >
            <TrashIcon />
          </Button>
        </div>
      </header>

      <Card className={cn("h-full w-full", className)}>
        <CardContent className="h-full w-full">{children}</CardContent>
      </Card>

      <DeleteNodeDialog
        open={showDeleteModal}
        onOpenChange={setShowDeleteModal}
        nodeTitle={baseNode.data.title}
        onConfirm={deleteNode}
      />

      <Handle
        type="source"
        position={Position.Left}
        className={handleClassName}
      />
      <Handle
        type="target"
        position={Position.Right}
        className={handleClassName}
      />
    </div>
  );
}
