import { Link, useNavigate } from "@tanstack/react-router"
import { BadgeCheckIcon, ChevronDownIcon, LogOutIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@app/ui/components/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@app/ui/components/dropdown-menu"
import { useAuth } from "@/lib/auth-context"

export function NavUser() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  const name = user.fullName ?? user.email
  const initials = name.slice(0, 2).toUpperCase()

  const identity = (
    <>
      <Avatar className="size-8">
        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
        <AvatarFallback className="bg-primary-soft text-xs font-semibold text-primary-ink">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 text-left leading-tight">
        <span className="truncate text-sm font-semibold">{name}</span>
        <span className="truncate text-2xs text-muted-foreground">
          {user.roleName}
        </span>
      </div>
    </>
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex max-w-56 items-center gap-2.5 rounded-md py-1 pr-1.5 pl-1 outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-accent"
        >
          {identity}
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-56" align="end" sideOffset={6}>
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            {identity}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/admin/account">
            <BadgeCheckIcon />
            Account
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={async () => {
            await logout()
            await navigate({ to: "/login" })
          }}
        >
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
