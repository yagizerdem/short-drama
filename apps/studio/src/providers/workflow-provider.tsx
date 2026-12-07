"use client";

import { createContext, useContext, useMemo, useState } from "react";

export type Tool = "select" | "hand";

export type WorkflowSettings = {
  tool: Tool;
};

type WorkflowProviderState = {
  workflowSettings: WorkflowSettings;
  setWorkflowSettings: React.Dispatch<React.SetStateAction<WorkflowSettings>>;
};

const WorkflowProviderContext = createContext<
  WorkflowProviderState | undefined
>(undefined);

type WorkflowProviderProps = {
  children: React.ReactNode;
};

export function WorkflowProvider({ children }: WorkflowProviderProps) {
  const [workflowSettings, setWorkflowSettings] = useState<WorkflowSettings>({
    tool: "select",
  });

  const value = useMemo(
    () => ({ workflowSettings, setWorkflowSettings }),
    [workflowSettings],
  );

  return (
    <WorkflowProviderContext.Provider value={value}>
      {children}
    </WorkflowProviderContext.Provider>
  );
}

export const useWorkflow = () => {
  const context = useContext(WorkflowProviderContext);

  if (context === undefined)
    throw new Error("useWorkflow must be used within a WorkflowProvider");

  return context;
};
