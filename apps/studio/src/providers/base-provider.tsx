"use client";

import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@short-drama/shadcnui/components/ui/sonner";
import { ReactFlowProvider } from "@xyflow/react";
import { WorkflowProvider } from "@/providers/workflow-provider";

type BaseProviderProps = {
  children: React.ReactNode;
};

export function BaseProvider({ children }: BaseProviderProps) {
  return (
    <QueryProvider>
      <ThemeProvider defaultTheme="system" storageKey="short-drama-theme">
        <ReactFlowProvider>
          <WorkflowProvider>{children}</WorkflowProvider>
          <Toaster duration={5000} position="top-right" />
        </ReactFlowProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
