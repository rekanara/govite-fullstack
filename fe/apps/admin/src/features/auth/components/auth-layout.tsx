import type { ReactNode } from "react"
import { AppLogo } from "@/components/app-logo"
import { usePublicSettings } from "@/lib/public-settings"

function Brand({
  appName,
  logoUrl,
}: {
  appName: string
  logoUrl: string | null
}) {
  return (
    <div className="flex items-center gap-2.5">
      <AppLogo logoUrl={logoUrl} className="size-8" />
      <div className="grid leading-tight">
        <span className="text-body font-bold">{appName}</span>
        <span className="text-xs text-muted-foreground">Admin panel</span>
      </div>
    </div>
  )
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}) {
  const settings = usePublicSettings()
  const appName = settings.data?.appName ?? "Rekanara"
  const logoUrl = settings.data?.logoUrl ?? null
  const loginNotice = settings.data?.loginNotice
  const supportEmail = settings.data?.supportEmail

  return (
    <div className="flex min-h-svh gap-5 bg-canvas p-3 sm:p-5">
      <aside className="hidden flex-1 flex-col justify-between rounded-xl border bg-card p-11 lg:flex">
        <Brand appName={appName} logoUrl={logoUrl} />
        <div className="flex flex-col gap-4">
          <h1 className="max-w-xl text-[34px] leading-[1.15] font-bold tracking-[-0.02em] text-balance">
            {settings.data?.tagline ||
              "Users, roles and app settings in one panel."}
          </h1>
          <p className="max-w-lg text-body text-muted-foreground">
            Per-resource permissions, two-step verification and an audit trail
            for every important change.
          </p>
        </div>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center gap-8 p-3 sm:p-10">
        <div className="lg:hidden">
          <Brand appName={appName} logoUrl={logoUrl} />
        </div>
        <div className="w-full max-w-[380px] space-y-5">
          <div className="space-y-2">
            <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">
              {title}
            </h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          {loginNotice && (
            <p className="rounded-lg border bg-subtle p-3 text-sm text-muted-foreground">
              {loginNotice}
            </p>
          )}
          {children}
          {supportEmail && (
            <p className="text-xs text-muted-foreground">
              Need help? Contact{" "}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-primary hover:underline"
              >
                {supportEmail}
              </a>
              .
            </p>
          )}
          {footer}
        </div>
      </main>
    </div>
  )
}
