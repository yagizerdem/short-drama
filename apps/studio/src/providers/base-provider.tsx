"use client"

import { ThemeProvider } from "./theme-provider"

type BaseProviderProps = {
  children: React.ReactNode
}

export function BaseProvider({ children }: BaseProviderProps) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="short-drama-theme">
      {children}
    </ThemeProvider>
  )
}
