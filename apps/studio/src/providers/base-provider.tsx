"use client"

import { QueryProvider } from "./query-provider"
import { ThemeProvider } from "./theme-provider"
import { WorkflowProvider } from "./workflow-provider"

type BaseProviderProps = {
  children: React.ReactNode
}

export function BaseProvider({ children }: BaseProviderProps) {
  return (
    <QueryProvider>
      <ThemeProvider defaultTheme="system" storageKey="short-drama-theme">
        <WorkflowProvider>
          {children}
        </WorkflowProvider>
      </ThemeProvider>
    </QueryProvider>
  )
}
