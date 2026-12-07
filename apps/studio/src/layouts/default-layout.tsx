

interface DefaultLayoutProps {
  children: React.ReactNode
}

export default function DefaultLayout({ children }: DefaultLayoutProps) {
  return <div className="min-h-full flex flex-col overflow-hidden w-full h-full">{children}</div>;
}
