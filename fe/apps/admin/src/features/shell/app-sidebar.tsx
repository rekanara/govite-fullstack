import { Link } from "@tanstack/react-router"
import { AppLogo } from "@/components/app-logo"
import { NavMain } from "@/features/shell/nav-main"
import { useNavGroups } from "@/features/shell/nav-items"
import { usePublicSettings } from "@/lib/public-settings"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@app/ui/components/sidebar"

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const groups = useNavGroups()
  const settings = usePublicSettings()
  const appName = settings.data?.appName ?? "Rekanara"
  const logoUrl = settings.data?.logoUrl ?? null

  return (
    <Sidebar {...props}>
      <SidebarHeader className="h-16 justify-center border-b px-3 py-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/admin/dashboard">
                <AppLogo logoUrl={logoUrl} className="size-7!" />
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {appName}
                  </span>
                  <span className="truncate text-2xs text-muted-foreground">
                    Admin panel
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g) => (
          <NavMain key={g.label} label={g.label} items={g.items} />
        ))}
      </SidebarContent>
    </Sidebar>
  )
}
