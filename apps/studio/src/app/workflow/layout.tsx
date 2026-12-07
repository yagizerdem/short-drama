import { WorkflowProvider } from "@/providers/workflow-provider"

export default function WorkflowLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkflowProvider>
      <div className="w-screen h-screen">{children}</div>
    </WorkflowProvider>
  )
}
