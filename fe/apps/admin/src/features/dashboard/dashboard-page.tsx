import type { ReactNode } from "react"
import { Card } from "@app/ui/components/card"
import { cn } from "@app/ui/lib/utils"
import { PageHeader } from "@/components/page"
import { DashboardAnnouncements } from "@/features/announcements/dashboard-announcements"
import { useAuth } from "@/lib/auth-context"

function Kpi({
  label,
  value,
  note,
  noteClass = "text-subtle-foreground",
}: {
  label: string
  value: ReactNode
  note: string
  noteClass?: string
}) {
  return (
    <Card className="gap-1.5 px-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="truncate text-kpi">{value}</p>
      <p className={cn("text-xs", noteClass)}>{note}</p>
    </Card>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const resources = new Set(user?.permissions.map((p) => p.resource)).size
  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${user?.fullName ?? user?.email}.`}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Kpi label="Role" value={user?.roleName} note="Your access level" />
        <Kpi
          label="Permissions"
          value={user?.permissions.length}
          note={`Across ${resources} resources`}
        />
        <Kpi
          label="Email"
          value={user?.email}
          note={user?.emailVerified ? "Verified" : "Not verified yet"}
          noteClass={
            user?.emailVerified ? "text-success" : "text-destructive-ink"
          }
        />
        <DashboardAnnouncements />
      </div>
    </>
  )
}
