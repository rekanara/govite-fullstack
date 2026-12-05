import type { ReactNode } from "react"
import { Badge } from "@app/ui/components/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@app/ui/components/card"

export function DetailHero({
  eyebrow,
  title,
  description,
  badges,
  actions,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  badges?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-1">
        {eyebrow && (
          <p className="text-xs font-medium text-muted-foreground">{eyebrow}</p>
        )}
        <h1 className="text-page">{title}</h1>
        {description && (
          <p className="max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        )}
        {badges && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">{badges}</div>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function DetailGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      {children}
    </div>
  )
}

export function DetailSection({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b py-3.5 [.border-b]:pb-3.5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {actions}
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 py-5">{children}</CardContent>
    </Card>
  )
}

export function DetailField({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="grid gap-0.5 border-t pt-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold break-words">{value}</div>
    </div>
  )
}

export function DangerZone({ children }: { children: ReactNode }) {
  return (
    <Card className="gap-0 border-destructive/25 py-0">
      <CardHeader className="border-b border-destructive/20 bg-destructive-soft py-3.5 [.border-b]:pb-3.5">
        <CardTitle className="text-destructive-ink">Danger zone</CardTitle>
        <CardDescription>
          High-impact actions require confirmation.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 py-5">{children}</CardContent>
    </Card>
  )
}

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "success" : "neutral"}>
      {active ? "Active" : "Inactive"}
    </Badge>
  )
}
