import { cn } from "@app/ui/lib/utils"

/**
 * Default app mark, shown until a logo is uploaded in Settings. Strokes use
 * --primary so the mark follows a white-label colour.
 */
export function AppLogo({
  logoUrl,
  className,
}: {
  logoUrl?: string | null
  className?: string
}) {
  if (logoUrl)
    return (
      <img
        src={logoUrl}
        alt=""
        className={cn("size-7 shrink-0 object-contain", className)}
      />
    )
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
    >
      <path
        d="M9 25V12.5a4.5 4.5 0 0 1 8.2-2.6L19.5 13.6"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M13.5 18.4l2.3 3.7a4.5 4.5 0 0 0 8.2-2.6V7"
        fill="none"
        stroke="var(--primary)"
        strokeOpacity="0.5"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
