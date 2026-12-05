import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@app/ui/components/button"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@app/ui/components/sidebar"
import { TooltipProvider } from "@app/ui/components/tooltip"
import { AppSidebar } from "@/features/shell/app-sidebar"
import { NavUser } from "@/features/shell/nav-user"
import { NavSearch } from "@/features/shell/nav-search"
import { NotificationBell } from "@/features/shell/notification-bell"
import { useTheme } from "@/components/theme-provider"
import { settledStatus } from "@/lib/auth-context"

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ context, location }) => {
    if ((await settledStatus(context.auth)) !== "authenticated") {
      throw redirect({ to: "/login", search: { redirect: location.href } })
    }
  },
  component: AdminLayout,
})

function AdminLayout() {
  const { theme, setTheme } = useTheme()
  const dark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  return (
    <TooltipProvider>
      <SidebarProvider
        style={{ "--sidebar-width": "15rem" } as React.CSSProperties}
      >
        <AppSidebar />
        <SidebarInset className="bg-canvas">
          <header className="flex h-16 shrink-0 items-center gap-2.5 border-b bg-background px-4 md:px-7">
            <SidebarTrigger className="md:hidden" />
            <NavSearch />
            <div className="ml-auto" />
            <Button
              variant="outline"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(dark ? "light" : "dark")}
            >
              {dark ? <SunIcon /> : <MoonIcon />}
            </Button>
            <NotificationBell />
            <NavUser />
          </header>
          <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-8 md:px-7">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
