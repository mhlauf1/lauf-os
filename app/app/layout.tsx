import { auth, signOut } from "@/lib/auth";
import { AppNav } from "./_components/app-nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Lauf OS</h1>
            <p className="text-xs text-muted-foreground">
              Projects and contacts
            </p>
          </div>
          {session && (
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Sign out
              </button>
            </form>
          )}
        </div>
        <AppNav />
      </header>
      <main className="w-full flex-1 px-4 py-6">
        {children}
      </main>
    </div>
  );
}
