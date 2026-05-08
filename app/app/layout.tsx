export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Lauf OS</h1>
            <p className="text-xs text-muted-foreground">
              Client and project dashboard
            </p>
          </div>
        </div>
      </header>
      <main className="w-full flex-1 px-4 py-6">
        {children}
      </main>
    </div>
  );
}
