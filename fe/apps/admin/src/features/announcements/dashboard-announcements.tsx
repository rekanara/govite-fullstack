import { Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { Badge } from "@app/ui/components/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@app/ui/components/card"
import { ListState } from "@/components/list-controls"
import { publishedAnnouncementsApi } from "@/features/announcements/api"
import { useAuth } from "@/lib/auth-context"

export function DashboardAnnouncements() {
  const { can } = useAuth()
  const enabled = can("announcements", "view")
  const announcements = useQuery({
    queryKey: ["announcements", "dashboard"],
    queryFn: () => publishedAnnouncementsApi.list({ page: 1, limit: 5 }),
    enabled,
  })
  if (!enabled) return null

  return (
    <Card className="gap-0 py-0 md:col-span-3">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b py-3.5 [.border-b]:pb-3.5">
        <div>
          <CardTitle>Announcements</CardTitle>
          <CardDescription>Latest published updates.</CardDescription>
        </div>
        {can("announcements", "manage") && (
          <Link
            to="/admin/administration/announcements"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Manage
          </Link>
        )}
      </CardHeader>
      <CardContent className="px-0">
        <div className="px-5 py-4 empty:hidden">
          <ListState
            loading={announcements.isPending}
            empty={announcements.data?.data.length === 0}
            error={announcements.error}
            emptyText="No announcements yet."
          />
        </div>
        {announcements.data && announcements.data.data.length > 0 && (
          <ol>
            {announcements.data.data.map((item) => (
              <li
                key={item.id}
                className="border-t border-muted px-5 py-3 first:border-t-0"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{item.title}</p>
                  {item.isPinned && <Badge variant="soft">Pinned</Badge>}
                </div>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                  {item.content}
                </p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
