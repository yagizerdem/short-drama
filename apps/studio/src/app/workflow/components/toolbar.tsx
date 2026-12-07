"use client";

import { Panel } from "@xyflow/react";
import {
  AudioLinesIcon,
  BookOpenIcon,
  BugIcon,
  CircleHelpIcon,
  HandIcon,
  ImageIcon,
  KeyboardIcon,
  MousePointer2Icon,
  PlusIcon,
  SearchIcon,
  TypeIcon,
  VideoIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@short-drama/shadcnui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@short-drama/shadcnui/components/ui/dropdown-menu";
import { Separator } from "@short-drama/shadcnui/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@short-drama/shadcnui/components/ui/tooltip";
import { Tool, useWorkflow } from "@/providers/workflow-provider";
import type { NodeKind } from "@short-drama/nodes-shared";
import { v4 as uuidv4 } from "uuid";
import { ThemeToggle } from "./theme-toggle";

type ToolbarProps = {
  onSearch?: () => void;
};

const tools: {
  tool: Tool;
  label: string;
  shortcut: string;
  icon: LucideIcon;
}[] = [
  { tool: "select", label: "Select", shortcut: "V", icon: MousePointer2Icon },
  { tool: "hand", label: "Hand", shortcut: "H", icon: HandIcon },
];

const nodeKinds: { kind: NodeKind; label: string; icon: LucideIcon }[] = [
  { kind: "text", label: "Text", icon: TypeIcon },
  { kind: "image", label: "Image", icon: ImageIcon },
  { kind: "video", label: "Video", icon: VideoIcon },
  { kind: "audio", label: "Audio", icon: AudioLinesIcon },
];

export default function Toolbar({ onSearch }: ToolbarProps) {
  const { workflowSettings, setWorkflowSettings, setNodes } = useWorkflow();

  function addNode(kind: NodeKind) {
    setNodes((prev) => [
      ...prev,
      {
        id: `node-${uuidv4()}`,
        data: { nodeKind: kind, title: kind } as const,
        position: { x: 0, y: 0 },
        type: "text",
        ariaLabel: `Node of kind ${kind}`,
      },
    ]);
  }

  return (
    <Panel position="bottom-center">
      <TooltipProvider delay={300}>
        <div
          role="toolbar"
          aria-label="Canvas tools"
          className="flex items-center gap-1 rounded-xl border bg-background/80 p-1 shadow-lg backdrop-blur"
        >
          <DropdownMenu>
            <Tooltip>
              <DropdownMenuTrigger
                render={
                  <TooltipTrigger
                    render={<Button size="icon" aria-label="Add node" />}
                  />
                }
              >
                <PlusIcon />
              </DropdownMenuTrigger>
              <TooltipContent>Add node</TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="top" sideOffset={8} className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Add node</DropdownMenuLabel>
                {nodeKinds.map(({ kind, label, icon: Icon }) => (
                  <DropdownMenuItem key={kind} onClick={() => addNode(kind)}>
                    <Icon />
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Separator orientation="vertical" className="mx-0.5 h-5!" />

          {tools.map(({ tool, label, shortcut, icon: Icon }) => (
            <Tooltip key={tool}>
              <TooltipTrigger
                render={
                  <Button
                    className={
                      workflowSettings.tool == tool ? "bg-chart-2" : ""
                    }
                    size="icon"
                    variant={
                      workflowSettings.tool === tool ? "secondary" : "ghost"
                    }
                    aria-label={label}
                    aria-pressed={workflowSettings.tool === tool}
                    onClick={() =>
                      setWorkflowSettings({ ...workflowSettings, tool: tool })
                    }
                  />
                }
              >
                <Icon />
              </TooltipTrigger>
              <TooltipContent>
                {label} <span className="opacity-60">{shortcut}</span>
              </TooltipContent>
            </Tooltip>
          ))}

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Search nodes"
                  onClick={onSearch}
                />
              }
            >
              <SearchIcon />
            </TooltipTrigger>
            <TooltipContent>Search nodes</TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <Tooltip>
              <DropdownMenuTrigger
                render={
                  <TooltipTrigger
                    render={
                      <Button size="icon" variant="ghost" aria-label="Help" />
                    }
                  />
                }
              >
                <CircleHelpIcon />
              </DropdownMenuTrigger>
              <TooltipContent>Help</TooltipContent>
            </Tooltip>
            <DropdownMenuContent
              side="top"
              align="end"
              sideOffset={8}
              className="w-52"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <BookOpenIcon />
                  Documentation
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <KeyboardIcon />
                  Keyboard shortcuts
                  <DropdownMenuShortcut>?</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <BugIcon />
                Report a bug
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Separator orientation="vertical" className="mx-0.5 h-5!" />

          <ThemeToggle />
        </div>
      </TooltipProvider>
    </Panel>
  );
}
