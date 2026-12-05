import { useState, type FormEvent, type ReactNode } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatDuration, SECURITY_POLICY } from "@app/contracts"
import { Button } from "@app/ui/components/button"
import { Checkbox } from "@app/ui/components/checkbox"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@app/ui/components/card"
import { Input } from "@app/ui/components/input"
import { Label } from "@app/ui/components/label"
import { Textarea } from "@app/ui/components/textarea"
import { cn } from "@app/ui/lib/utils"
import { PageHeader } from "@/components/page"
import { RequirePermission } from "@/features/auth/require-permission"
import { settingsApi } from "@/features/settings/api"

const SECTIONS = [
  {
    id: "general",
    title: "General",
    description: "Name, description and regional defaults.",
  },
  {
    id: "branding",
    title: "Branding",
    description: "Logo, banner and text shown on sign-in and in emails.",
  },
  {
    id: "contact",
    title: "Contact & location",
    description: "Support contact and operating address.",
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Delivery channels for all users of this app.",
  },
  {
    id: "security",
    title: "Security",
    description: "Fixed limits enforced by the API. Change them in code.",
  },
] as const
type SectionId = (typeof SECTIONS)[number]["id"]

export function SettingsPage() {
  const queryClient = useQueryClient()
  const [section, setSection] = useState<SectionId>("general")
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: settingsApi.get,
  })

  // undefined = keep; null = cleared; string = newly uploaded.
  const [logoUrl, setLogoUrl] = useState<string | null | undefined>(undefined)
  const [bannerUrl, setBannerUrl] = useState<string | null | undefined>(
    undefined
  )

  const upload = useMutation({
    mutationFn: settingsApi.uploadImage,
  })

  const save = useMutation({
    mutationFn: settingsApi.update,
    onSuccess: async () => {
      toast.success("Settings saved")
      setLogoUrl(undefined)
      setBannerUrl(undefined)
      await queryClient.invalidateQueries({ queryKey: ["settings"] })
    },
  })

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const num = (v: FormDataEntryValue | null) => {
      const s = String(v ?? "").trim()
      return s ? Number(s) : null
    }
    const str = (v: FormDataEntryValue | null) => {
      const s = String(v ?? "").trim()
      return s || null
    }

    save.mutate({
      appName: String(form.get("appName")),
      tagline: str(form.get("tagline")),
      description: str(form.get("description")),
      supportEmail: str(form.get("supportEmail")),
      supportPhone: str(form.get("supportPhone")),
      logoUrl:
        logoUrl === undefined ? (settings.data?.logoUrl ?? null) : logoUrl,
      bannerUrl:
        bannerUrl === undefined
          ? (settings.data?.bannerUrl ?? null)
          : bannerUrl,
      loginNotice: str(form.get("loginNotice")),
      emailFooter: str(form.get("emailFooter")),
      timezone: String(form.get("timezone")) || "Asia/Jakarta",
      currency: (String(form.get("currency")) || "IDR").toUpperCase(),
      address: str(form.get("address")),
      district: str(form.get("district")),
      city: str(form.get("city")),
      province: str(form.get("province")),
      country: str(form.get("country")),
      postalCode: str(form.get("postalCode")),
      latitude: num(form.get("latitude")),
      longitude: num(form.get("longitude")),
      maintenanceRetentionDays: Number(form.get("maintenanceRetentionDays")),
      pushNotificationsEnabled: form.get("pushNotificationsEnabled") === "on",
    })
  }

  const currentLogo = logoUrl === undefined ? settings.data?.logoUrl : logoUrl
  const currentBanner =
    bannerUrl === undefined ? settings.data?.bannerUrl : bannerUrl
  const data = settings.data

  // Every section stays mounted (hidden) so one form submits all fields; on
  // an invalid field, open its section so the browser can focus it.
  const panel = (id: SectionId, children: ReactNode, editable = true) => {
    const meta = SECTIONS.find((s) => s.id === id)!
    return (
      <Card
        data-section={id}
        className={cn("gap-0 py-0", section !== id && "hidden")}
      >
        <CardHeader className="border-b py-4 [.border-b]:pb-4">
          <CardTitle>{meta.title}</CardTitle>
          <CardDescription>{meta.description}</CardDescription>
        </CardHeader>
        <CardContent className="py-1">{children}</CardContent>
        {editable && (
          <CardFooter className="justify-between gap-3 border-t bg-subtle py-3 [.border-t]:pt-3">
            <p className="text-xs text-muted-foreground">
              Applies to every user of this app.
            </p>
            <Button disabled={save.isPending || upload.isPending}>
              Save settings
            </Button>
          </CardFooter>
        )}
      </Card>
    )
  }

  return (
    <RequirePermission resource="settings" action="manage">
      <PageHeader
        title="Settings"
        description="App identity, contact details and security limits."
      />
      {data && (
        <div className="grid items-start gap-4 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
          <Card className="p-2 lg:sticky lg:top-4">
            <nav aria-label="Settings sections" className="grid gap-0.5">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-current={section === s.id ? "page" : undefined}
                  onClick={() => setSection(s.id)}
                  className="flex h-9 items-center rounded-md px-2.5 text-left text-body font-medium text-muted-foreground outline-none hover:bg-subtle hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-primary-soft aria-[current=page]:font-semibold aria-[current=page]:text-primary-ink"
                >
                  {s.title}
                </button>
              ))}
            </nav>
          </Card>

          <form
            onSubmit={onSubmit}
            onInvalidCapture={(e) => {
              const id = (e.target as HTMLElement)
                .closest("[data-section]")
                ?.getAttribute("data-section") as SectionId | undefined
              if (id && id !== section) setSection(id)
            }}
          >
            {panel(
              "general",
              <>
                <Row
                  label="App name"
                  hint="Shown in the sidebar, tab title and emails"
                  htmlFor="appName"
                >
                  <Input
                    id="appName"
                    name="appName"
                    defaultValue={data.appName}
                    required
                  />
                </Row>
                <Row
                  label="Tagline"
                  hint="Headline on the sign-in page"
                  htmlFor="tagline"
                >
                  <Input
                    id="tagline"
                    name="tagline"
                    maxLength={150}
                    defaultValue={data.tagline ?? ""}
                    placeholder="e.g. Modern Fullstack Starter"
                  />
                </Row>
                <Row
                  label="Description"
                  hint="Short description of the app"
                  htmlFor="description"
                >
                  <Textarea
                    id="description"
                    name="description"
                    rows={3}
                    maxLength={1000}
                    defaultValue={data.description ?? ""}
                  />
                </Row>
                <Row
                  label="Currency"
                  hint="ISO 4217 code, e.g. IDR"
                  htmlFor="currency"
                >
                  <Input
                    id="currency"
                    name="currency"
                    maxLength={3}
                    defaultValue={data.currency}
                    placeholder="IDR"
                    required
                    className="max-w-32"
                  />
                </Row>
                <Row
                  label="Timezone"
                  hint="IANA name, e.g. Asia/Jakarta"
                  htmlFor="timezone"
                >
                  <Input
                    id="timezone"
                    name="timezone"
                    defaultValue={data.timezone}
                    required
                    className="max-w-64"
                  />
                </Row>
                <Row
                  label="Cleanup retention"
                  hint="Days to keep audit entries and expired data (7–3650)"
                  htmlFor="maintenanceRetentionDays"
                >
                  <div className="flex items-center gap-2">
                    <Input
                      id="maintenanceRetentionDays"
                      name="maintenanceRetentionDays"
                      type="number"
                      min={7}
                      max={3650}
                      defaultValue={data.maintenanceRetentionDays}
                      required
                      className="max-w-28"
                    />
                    <span className="text-sm text-muted-foreground">days</span>
                  </div>
                </Row>
              </>
            )}

            {panel(
              "branding",
              <>
                <Row label="Logo" hint="JPEG, PNG or WebP; square works best">
                  <ImageUploader
                    label="logo"
                    value={currentLogo}
                    aspect="square"
                    pending={upload.isPending}
                    onClear={() => setLogoUrl(null)}
                    onSelect={(file) =>
                      upload.mutate(file, {
                        onSuccess: ({ url }) => {
                          setLogoUrl(url)
                          toast.success("Logo uploaded; save to apply")
                        },
                      })
                    }
                  />
                </Row>
                <Row label="Banner" hint="Wide image for public pages">
                  <ImageUploader
                    label="banner"
                    value={currentBanner}
                    aspect="wide"
                    pending={upload.isPending}
                    onClear={() => setBannerUrl(null)}
                    onSelect={(file) =>
                      upload.mutate(file, {
                        onSuccess: ({ url }) => {
                          setBannerUrl(url)
                          toast.success("Banner uploaded; save to apply")
                        },
                      })
                    }
                  />
                </Row>
                <Row
                  label="Login notice"
                  hint="Optional message on the sign-in page"
                  htmlFor="loginNotice"
                >
                  <Input
                    id="loginNotice"
                    name="loginNotice"
                    maxLength={500}
                    defaultValue={data.loginNotice ?? ""}
                  />
                </Row>
                <Row
                  label="Email footer"
                  hint="Appended to transactional emails"
                  htmlFor="emailFooter"
                >
                  <Textarea
                    id="emailFooter"
                    name="emailFooter"
                    rows={2}
                    maxLength={1000}
                    defaultValue={data.emailFooter ?? ""}
                  />
                </Row>
              </>
            )}

            {panel(
              "contact",
              <>
                <Row
                  label="Support email"
                  hint="Shown on the sign-in page"
                  htmlFor="supportEmail"
                >
                  <Input
                    id="supportEmail"
                    name="supportEmail"
                    type="email"
                    defaultValue={data.supportEmail ?? ""}
                  />
                </Row>
                <Row label="Support phone" htmlFor="supportPhone">
                  <Input
                    id="supportPhone"
                    name="supportPhone"
                    type="tel"
                    maxLength={30}
                    defaultValue={data.supportPhone ?? ""}
                    placeholder="+62 812..."
                  />
                </Row>
                <Row label="Address" htmlFor="address">
                  <Input
                    id="address"
                    name="address"
                    maxLength={200}
                    defaultValue={data.address ?? ""}
                    placeholder="Jalan, nomor, gedung..."
                  />
                </Row>
                <Row label="Region" hint="District, city, province">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <Input
                      aria-label="District"
                      name="district"
                      maxLength={100}
                      defaultValue={data.district ?? ""}
                      placeholder="District"
                    />
                    <Input
                      aria-label="City"
                      name="city"
                      maxLength={100}
                      defaultValue={data.city ?? ""}
                      placeholder="City"
                    />
                    <Input
                      aria-label="Province"
                      name="province"
                      maxLength={100}
                      defaultValue={data.province ?? ""}
                      placeholder="Province"
                    />
                  </div>
                </Row>
                <Row label="Country & postal code">
                  <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_10rem]">
                    <Input
                      aria-label="Country"
                      name="country"
                      maxLength={100}
                      defaultValue={data.country ?? ""}
                      placeholder="Country"
                    />
                    <Input
                      aria-label="Postal code"
                      name="postalCode"
                      maxLength={20}
                      defaultValue={data.postalCode ?? ""}
                      placeholder="Postal code"
                    />
                  </div>
                </Row>
                <Row label="Coordinates" hint="Latitude and longitude">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      aria-label="Latitude"
                      name="latitude"
                      type="number"
                      step="any"
                      min={-90}
                      max={90}
                      defaultValue={data.latitude ?? ""}
                      placeholder="-6.200000"
                    />
                    <Input
                      aria-label="Longitude"
                      name="longitude"
                      type="number"
                      step="any"
                      min={-180}
                      max={180}
                      defaultValue={data.longitude ?? ""}
                      placeholder="106.816666"
                    />
                  </div>
                </Row>
              </>
            )}

            {panel(
              "notifications",
              <Row
                label="Push notifications"
                hint="Users can still turn push off for their own devices"
              >
                <label className="flex items-center gap-2.5 text-sm">
                  <Checkbox
                    name="pushNotificationsEnabled"
                    defaultChecked={data.pushNotificationsEnabled}
                  />
                  Send push notifications
                </label>
              </Row>
            )}

            {panel(
              "security",
              <>
                {(
                  [
                    [
                      "Password length",
                      `${SECURITY_POLICY.passwordMinLength}–${SECURITY_POLICY.passwordMaxLength} characters`,
                    ],
                    [
                      "Access token",
                      formatDuration(SECURITY_POLICY.accessTokenTtlMs),
                    ],
                    [
                      "Session lifetime",
                      `${formatDuration(SECURITY_POLICY.refreshTokenTtlMs)} per sign-in, renewed on use`,
                    ],
                    [
                      "Password reset link",
                      formatDuration(SECURITY_POLICY.passwordResetLinkTtlMs),
                    ],
                    [
                      "Password reset code",
                      formatDuration(SECURITY_POLICY.passwordResetCodeTtlMs),
                    ],
                    [
                      "Invite link",
                      formatDuration(SECURITY_POLICY.inviteTtlMs),
                    ],
                    [
                      "Email verification link",
                      formatDuration(SECURITY_POLICY.emailVerificationTtlMs),
                    ],
                    [
                      "Wrong code attempts",
                      `${SECURITY_POLICY.maxCodeAttempts} per code`,
                    ],
                  ] as const
                ).map(([label, value]) => (
                  <Row key={label} label={label}>
                    <p className="text-sm font-medium">{value}</p>
                  </Row>
                ))}
              </>,
              false
            )}
          </form>
        </div>
      )}
    </RequirePermission>
  )
}

/** One settings line: label and hint on the left, control on the right. */
function Row({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string
  hint?: string
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-2 border-t py-4 first:border-t-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-6">
      <div className="grid content-start gap-0.5">
        <Label htmlFor={htmlFor} className="text-sm font-semibold">
          {label}
        </Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="max-w-xl min-w-0">{children}</div>
    </div>
  )
}

function ImageUploader({
  label,
  value,
  onSelect,
  onClear,
  pending,
  aspect,
}: {
  label: string
  value?: string | null
  onSelect: (file: File) => void
  onClear: () => void
  pending: boolean
  aspect: "square" | "wide"
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-lg border bg-subtle text-2xs text-subtle-foreground",
          aspect === "wide" ? "h-11 w-28" : "size-11"
        )}
      >
        {value ? (
          <img
            src={value}
            alt=""
            className={cn(
              "size-full",
              aspect === "wide" ? "object-cover" : "object-contain p-1"
            )}
          />
        ) : (
          "None"
        )}
      </div>
      <Button asChild variant="outline" size="sm" disabled={pending}>
        <label>
          {value ? `Change ${label}` : `Upload ${label}`}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={pending}
            onChange={(e) => {
              const file = e.currentTarget.files?.[0]
              if (file) onSelect(file)
              e.currentTarget.value = ""
            }}
          />
        </label>
      </Button>
      {value && (
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          Remove
        </Button>
      )}
    </div>
  )
}
