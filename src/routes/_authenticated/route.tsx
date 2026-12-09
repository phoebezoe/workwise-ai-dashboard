import { Outlet, createFileRoute, redirect, useRouterState } from "@tanstack/react-router";

import { AppSidebar } from "@/components/app-sidebar";
import { navItems } from "@/components/nav-items";
import { PixelCity } from "@/components/pixel-city";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";

// Gate for every signed-in page. Client-only: the session lives in browser storage.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { user: { id: data.user.id, email: data.user.email ?? "Signed in" } };
  },
  component: AppShell,
});

function AppShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = navItems.find((item) => item.url === pathname);

  return (
    <SidebarProvider>
      <div className="flex min-h-svh w-full">
        <PixelCity />
        <AppSidebar />
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-glass-border glass-fill px-3 sm:px-5">
            <SidebarTrigger aria-label="Toggle navigation" />
            <div className="h-5 w-px bg-glass-border" />
            <p className="min-w-0 truncate font-heading text-base font-semibold text-foreground">
              {current?.title ?? "WorkWise AI"}
            </p>
          </header>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl">
              <Outlet />
            </div>
          </main>
          <footer className="relative z-10 border-t border-glass-border glass-fill px-4 py-3 text-center text-sm text-foreground">
            AI-generated content may contain errors. Please review before use.
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
