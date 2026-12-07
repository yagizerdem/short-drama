import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@short-drama/shadcnui/lib/utils";
import { markdownContentClassName } from "./markdown-styles";

interface MarkdownPreviewProps {
  value: string;
  placeholder?: string | undefined;
  className?: string | undefined;
}

const tableClassName =
  "[&_table]:my-2 [&_table]:w-full [&_table]:border-collapse [&_table]:text-left " +
  "[&_th]:border [&_th]:bg-muted [&_th]:px-2 [&_th]:py-1 [&_th]:font-medium " +
  "[&_td]:border [&_td]:px-2 [&_td]:py-1";

const imageClassName = "[&_img]:my-2 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-md";

// react-markdown drops `data:` URLs by default; allow inline images (e.g. pasted base64).
function urlTransform(url: string, key: string) {
  if (key === "src" && url.startsWith("data:image/")) return url;
  return defaultUrlTransform(url);
}

export function MarkdownPreview({
  value,
  placeholder,
  className,
}: MarkdownPreviewProps) {
  if (!value.trim()) {
    return placeholder ? (
      <p className={cn("text-sm text-muted-foreground", className)}>
        {placeholder}
      </p>
    ) : null;
  }

  return (
    <div
      className={cn(
        markdownContentClassName,
        tableClassName,
        imageClassName,
        "break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={urlTransform}
        components={{
          a: ({ node: _node, ...props }) => (
            <a {...props} target="_blank" rel="noopener noreferrer" />
          ),
        }}
      >
        {value}
      </ReactMarkdown>
    </div>
  );
}
