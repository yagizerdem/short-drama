import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@short-drama/shadcnui/components/ui/card";
import { cn } from "@short-drama/shadcnui/lib/utils";

interface BaseNodeWrapperProps {
  title?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Shared card frame for every workflow node: optional title, then the node's own content. */
export function BaseNodeWrapper({
  title,
  className,
  children,
}: BaseNodeWrapperProps) {
  return (
    <Card className={cn("w-64", className)}>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>{children}</CardContent>
    </Card>
  );
}
