import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  ActivityIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
  WebhookIcon,
} from "lucide-react"
import type { Resource, Action } from "@app/contracts"
import type { NavItem } from "@/features/shell/nav-main"
import { useAuth } from "@/lib/auth-context"

type Guarded = NavItem & { permission?: [Resource, Action] }

const overview: Guarded[] = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: <LayoutDashboardIcon />,
  },
]

const administration: Guarded[] = [
  {
    title: "Users",
    url: "/admin/administration/users",
    icon: <UsersIcon />,
    permission: ["users", "manage"],
  },
  {
    title: "Announcements",
    url: "/admin/administration/announcements",
    icon: <MegaphoneIcon />,
    permission: ["announcements", "manage"],
  },
  {
    title: "Roles",
    url: "/admin/administration/roles",
    icon: <ShieldIcon />,
    permission: ["roles", "manage"],
  },
  {
    title: "Permissions",
    url: "/admin/administration/permissions",
    icon: <KeyRoundIcon />,
    permission: ["permissions", "view"],
  },
  {
    title: "Audit log",
    url: "/admin/administration/audit",
    icon: <ScrollTextIcon />,
    permission: ["audit", "view"],
  },
  {
    title: "Webhooks",
    url: "/admin/administration/webhooks",
    icon: <WebhookIcon />,
    permission: ["webhooks", "manage"],
  },
  {
    title: "API keys",
    url: "/admin/administration/api-keys",
    icon: <KeyRoundIcon />,
    permission: ["apiKeys", "manage"],
  },
  {
    title: "Settings",
    url: "/admin/administration/settings",
    icon: <SettingsIcon />,
    permission: ["settings", "manage"],
  },
  {
    title: "System status",
    url: "/admin/administration/system",
    icon: <ActivityIcon />,
    permission: ["settings", "manage"],
  },
]

/** Menu groups the current user may open; shared by the sidebar and search. */
export function useNavGroups() {
  const { can } = useAuth()
  const visible = (items: Guarded[]) =>
    items.filter((i) => !i.permission || can(...i.permission))
  return [
    { label: "Overview", items: visible(overview) },
    { label: "Administration", items: visible(administration) },
  ].filter((g) => g.items.length > 0)
}
