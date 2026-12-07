"use client"

import { Panel } from "@xyflow/react"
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
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Button } from "@short-drama/shadcnui/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@short-drama/shadcnui/components/ui/dropdown-menu"
import { Separator } from "@short-drama/shadcnui/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@short-drama/shadcnui/components/ui/tooltip"

export type Tool = "select" | "hand"
export type NodeKind = "text" | "image" | "video" | "audio"

type ToolbarProps = {
  tool: Tool
  onToolChange: (tool: Tool) => void
  onAddNode?: (kind: NodeKind) => void
  onSearch?: () => void
}

const tools: { id: Tool; label: string; shortcut: string; icon: LucideIcon }[] = [
  { id: "select", label: "Select", shortcut: "V", icon: MousePointer2Icon },
  { id: "hand", label: "Hand", shortcut: "H", icon: HandIcon },
]

const nodeKinds: { id: NodeKind; label: string; icon: LucideIcon }[] = [
  { id: "text", label: "Text", icon: TypeIcon },
  { id: "image", label: "Image", icon: ImageIcon },
  { id: "video", label: "Video", icon: VideoIcon },
  { id: "audio", label: "Audio", icon: AudioLinesIcon },
]

export default function Toolbar({ tool, onToolChange, onAddNode, onSearch }: ToolbarProps) {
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
                {nodeKinds.map(({ id, label, icon: Icon }) => (
                  <DropdownMenuItem key={id} onClick={() => onAddNode?.(id)}>
                    <Icon />
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Separator orientation="vertical" className="mx-0.5 h-5!" />

          {tools.map(({ id, label, shortcut, icon: Icon }) => (
            <Tooltip key={id}>
              <TooltipTrigger
                render={
                  <Button
                    size="icon"
                    variant={tool === id ? "secondary" : "ghost"}
                    aria-label={label}
                    aria-pressed={tool === id}
                    onClick={() => onToolChange(id)}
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
                <Button size="icon" variant="ghost" aria-label="Search nodes" onClick={onSearch} />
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
                    render={<Button size="icon" variant="ghost" aria-label="Help" />}
                  />
                }
              >
                <CircleHelpIcon />
              </DropdownMenuTrigger>
              <TooltipContent>Help</TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-52">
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
        </div>
      </TooltipProvider>
    </Panel>
  )
}
