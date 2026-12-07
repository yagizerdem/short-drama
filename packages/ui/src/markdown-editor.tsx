"use client";

import { useEffect, useRef, useState } from "react";
import {
  BoldIcon,
  CodeIcon,
  EyeIcon,
  Heading1Icon,
  Heading2Icon,
  ImageIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  Maximize2Icon,
  Minimize2Icon,
  PencilIcon,
  QuoteIcon,
  StrikethroughIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@short-drama/shadcnui/components/ui/button";
import { Toggle } from "@short-drama/shadcnui/components/ui/toggle";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@short-drama/shadcnui/components/ui/toggle-group";
import { Separator } from "@short-drama/shadcnui/components/ui/separator";
import { cn } from "@short-drama/shadcnui/lib/utils";

import { MarkdownPreview } from "./markdown-preview";

export { markdownContentClassName } from "./markdown-styles";

interface MarkdownEditorProps {
  /** Markdown text. */
  value: string;
  onChange: (markdown: string) => void;
  /** When false, only the rendered preview is shown. */
  editable?: boolean | undefined;
  /** Hide the toolbar (formatting buttons, mode switch and full screen). */
  hideToolbar?: boolean | undefined;
  placeholder?: string | undefined;
  className?: string | undefined;
}

type EditorMode = "write" | "preview";

/** The text of a textarea edit: what replaces the selection, and where the selection ends up. */
type TextEdit = {
  start: number;
  end: number;
  text: string;
  selectionStart: number;
  selectionEnd: number;
};

/** Wraps the selection in `marker` (e.g. `**`), or unwraps it when it is already wrapped. */
function wrapSelection(
  value: string,
  start: number,
  end: number,
  marker: string,
): TextEdit {
  const before = value.slice(start - marker.length, start);
  const after = value.slice(end, end + marker.length);
  const selected = value.slice(start, end);

  if (before === marker && after === marker) {
    return {
      start: start - marker.length,
      end: end + marker.length,
      text: selected,
      selectionStart: start - marker.length,
      selectionEnd: end - marker.length,
    };
  }

  return {
    start,
    end,
    text: marker + selected + marker,
    selectionStart: start + marker.length,
    selectionEnd: end + marker.length,
  };
}

const blockPrefixPattern = /^(#{1,6} |> |- |\d+\. )/;

/**
 * Gives every line touched by the selection the prefix `prefixFor(i)` (e.g. `# `, `- `),
 * replacing any other block prefix. When every line already has it, removes it instead.
 */
function prefixLines(
  value: string,
  start: number,
  end: number,
  prefixFor: (lineIndex: number) => string,
  matches: (line: string) => boolean,
): TextEdit {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const newlineAfter = value.indexOf("\n", end);
  const lineEnd = newlineAfter === -1 ? value.length : newlineAfter;
  const lines = value.slice(lineStart, lineEnd).split("\n");

  const remove = lines.every(matches);
  const text = lines
    .map((line, i) => {
      const bare = line.replace(blockPrefixPattern, "");
      return remove ? bare : prefixFor(i) + bare;
    })
    .join("\n");

  return {
    start: lineStart,
    end: lineEnd,
    text,
    selectionStart: lineStart,
    selectionEnd: lineStart + text.length,
  };
}

const linePrefix = (prefix: string) => ({
  apply: (value: string, start: number, end: number) =>
    prefixLines(
      value,
      start,
      end,
      () => prefix,
      (line) => line.startsWith(prefix),
    ),
});

type ToolbarItem = {
  label: string;
  icon: LucideIcon;
  shortcut?: string;
  apply: (value: string, start: number, end: number) => TextEdit;
};

// Groups are separated by a divider in the toolbar.
const toolbarGroups: ToolbarItem[][] = [
  [
    { label: "Heading 1", icon: Heading1Icon, ...linePrefix("# ") },
    { label: "Heading 2", icon: Heading2Icon, ...linePrefix("## ") },
  ],
  [
    {
      label: "Bold",
      icon: BoldIcon,
      shortcut: "b",
      apply: (v, s, e) => wrapSelection(v, s, e, "**"),
    },
    {
      label: "Italic",
      icon: ItalicIcon,
      shortcut: "i",
      apply: (v, s, e) => wrapSelection(v, s, e, "_"),
    },
    {
      label: "Strikethrough",
      icon: StrikethroughIcon,
      apply: (v, s, e) => wrapSelection(v, s, e, "~~"),
    },
    {
      label: "Inline code",
      icon: CodeIcon,
      shortcut: "e",
      apply: (v, s, e) => wrapSelection(v, s, e, "`"),
    },
  ],
  [
    { label: "Bullet list", icon: ListIcon, ...linePrefix("- ") },
    {
      label: "Numbered list",
      icon: ListOrderedIcon,
      apply: (v, s, e) =>
        prefixLines(
          v,
          s,
          e,
          (i) => `${i + 1}. `,
          (line) => /^\d+\. /.test(line),
        ),
    },
    { label: "Quote", icon: QuoteIcon, ...linePrefix("> ") },
  ],
];

const toolbarItems = toolbarGroups.flat();

/**
 * Applies an edit to the textarea. `insertText` keeps the browser's undo history and fires an
 * input event (so React's onChange runs); if the browser refuses it, set the value directly.
 */
function applyEdit(
  textarea: HTMLTextAreaElement,
  edit: TextEdit,
  onChange: (value: string) => void,
) {
  textarea.focus();
  textarea.setSelectionRange(edit.start, edit.end);
  const inserted = document.execCommand("insertText", false, edit.text);
  if (!inserted) {
    const value = textarea.value;
    onChange(value.slice(0, edit.start) + edit.text + value.slice(edit.end));
  }
  requestAnimationFrame(() =>
    textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd),
  );
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function imageFiles(files: FileList | null | undefined) {
  return Array.from(files ?? []).filter((file) =>
    file.type.startsWith("image/"),
  );
}

type MarkdownToolbarProps = {
  mode: EditorMode;
  onInsertImage: () => void;
  onModeChange: (mode: EditorMode) => void;
  onFormat: (item: ToolbarItem) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
};

function MarkdownToolbar({
  mode,
  onInsertImage,
  onModeChange,
  onFormat,
  isFullscreen,
  onToggleFullscreen,
}: MarkdownToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap items-center gap-0.5 border-b p-1"
    >
      {mode === "write" &&
        toolbarGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="flex items-center gap-0.5">
            {groupIndex > 0 && (
              <Separator orientation="vertical" className="mx-1 h-5!" />
            )}
            {group.map((item) => {
              const Icon = item.icon;
              const title = item.shortcut
                ? `${item.label} (Ctrl+${item.shortcut.toUpperCase()})`
                : item.label;
              return (
                <Button
                  key={item.label}
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={item.label}
                  title={title}
                  // Keep the textarea's selection: don't let the button take focus on click.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onFormat(item)}
                >
                  <Icon />
                </Button>
              );
            })}
            {groupIndex === toolbarGroups.length - 1 && (
              <>
                <Separator orientation="vertical" className="mx-1 h-5!" />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Image"
                  title="Image (or paste / drop an image)"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={onInsertImage}
                >
                  <ImageIcon />
                </Button>
              </>
            )}
          </div>
        ))}
      <ToggleGroup
        size="sm"
        className="ml-auto"
        aria-label="Editor mode"
        value={[mode]}
        onValueChange={(value: string[]) => {
          // Clicking the active item would empty the group; keep one mode selected.
          const next = value[0];
          if (next === "write" || next === "preview") onModeChange(next);
        }}
      >
        <ToggleGroupItem value="write" aria-label="Write" title="Write">
          <PencilIcon />
          Write
        </ToggleGroupItem>
        <ToggleGroupItem value="preview" aria-label="Preview" title="Preview">
          <EyeIcon />
          Preview
        </ToggleGroupItem>
      </ToggleGroup>
      <Separator orientation="vertical" className="mx-1 h-5!" />
      <Toggle
        size="sm"
        aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
        title={isFullscreen ? "Exit full screen" : "Full screen"}
        pressed={isFullscreen}
        onPressedChange={onToggleFullscreen}
      >
        {isFullscreen ? <Minimize2Icon /> : <Maximize2Icon />}
      </Toggle>
    </div>
  );
}

/** Markdown editor: write the raw markdown, switch to Preview to see the rendered output. */
export function MarkdownEditor({
  value,
  onChange,
  editable = true,
  hideToolbar = false,
  placeholder = "Write markdown…",
  className,
}: MarkdownEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<EditorMode>("write");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // A read-only editor has nothing to write: show the rendered output.
  const shownMode: EditorMode = editable ? mode : "preview";

  // Full screen uses the browser Fullscreen API rather than a fixed overlay: the editor often
  // sits inside a dialog or a canvas node whose transform would break `position: fixed`.
  useEffect(() => {
    const sync = () =>
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  function toggleFullscreen() {
    const container = containerRef.current;
    if (!container) return;
    const request =
      document.fullscreenElement === container
        ? document.exitFullscreen()
        : container.requestFullscreen();
    request
      .then(() => textareaRef.current?.focus())
      .catch(() => {
        // Fullscreen can be refused (e.g. not allowed in an iframe); nothing else to do.
      });
  }

  function changeMode(next: EditorMode) {
    setMode(next);
    if (next === "write")
      requestAnimationFrame(() => textareaRef.current?.focus());
  }

  function format(item: ToolbarItem) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const edit = item.apply(
      textarea.value,
      textarea.selectionStart,
      textarea.selectionEnd,
    );
    applyEdit(textarea, edit, onChange);
  }

  /**
   * Inserts images at the cursor as markdown. There is no upload backend, so each image is
   * embedded as a data URL in the markdown itself.
   */
  async function insertImages(files: File[]) {
    const textarea = textareaRef.current;
    if (!textarea || files.length === 0) return;
    const urls = await Promise.all(files.map(readAsDataUrl));
    const markdown = files
      .map((file, i) => `![${file.name.replace(/[[\]]/g, "")}](${urls[i]})`)
      .join("\n\n");
    const {
      selectionStart: start,
      selectionEnd: end,
      value: current,
    } = textarea;
    // Put the image on its own line(s).
    const before = start > 0 && current[start - 1] !== "\n" ? "\n\n" : "";
    const after = end < current.length && current[end] !== "\n" ? "\n\n" : "";
    const text = before + markdown + after;
    const caret = start + text.length;
    applyEdit(
      textarea,
      { start, end, text, selectionStart: caret, selectionEnd: caret },
      onChange,
    );
  }

  function handlePaste(event: React.ClipboardEvent<HTMLTextAreaElement>) {
    const files = imageFiles(event.clipboardData.files);
    if (files.length === 0) return;
    event.preventDefault();
    void insertImages(files);
  }

  function handleDrop(event: React.DragEvent<HTMLTextAreaElement>) {
    const files = imageFiles(event.dataTransfer.files);
    if (files.length === 0) return;
    event.preventDefault();
    void insertImages(files);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey)
      return;
    const item = toolbarItems.find(
      (i) => i.shortcut === event.key.toLowerCase(),
    );
    if (!item) return;
    event.preventDefault();
    format(item);
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border bg-background",
        className,
        isFullscreen && "rounded-none border-0",
      )}
    >
      {editable && !hideToolbar && (
        <MarkdownToolbar
          mode={shownMode}
          onInsertImage={() => fileInputRef.current?.click()}
          onModeChange={changeMode}
          onFormat={format}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          void insertImages(imageFiles(event.target.files));
          event.target.value = "";
        }}
      />
      {shownMode === "write" ? (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onDrop={handleDrop}
          placeholder={placeholder}
          spellCheck={false}
          aria-label="Markdown"
          className="min-h-24 flex-1 resize-none bg-transparent px-3 py-2 font-mono text-sm leading-relaxed outline-none placeholder:text-muted-foreground"
        />
      ) : (
        <div className="min-h-24 flex-1 overflow-auto px-3 py-2">
          <MarkdownPreview value={value} placeholder="Nothing to preview" />
        </div>
      )}
    </div>
  );
}
