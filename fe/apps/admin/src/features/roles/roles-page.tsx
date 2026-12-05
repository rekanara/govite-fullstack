import { useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "@tanstack/react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import type {
  PermissionDef,
  RolePermission,
  RoleResponse,
  Scope,
} from "@app/contracts"
import { Badge } from "@app/ui/components/badge"
import { Button } from "@app/ui/components/button"
import { Card } from "@app/ui/components/card"
import { Checkbox } from "@app/ui/components/checkbox"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@app/ui/components/dialog"
import { Input } from "@app/ui/components/input"
import { Label } from "@app/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@app/ui/components/select"
import { Skeleton } from "@app/ui/components/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@app/ui/components/table"
import { ConfirmAction } from "@/components/confirm-action"
import { PageHeader } from "@/components/page"
import { RequirePermission } from "@/features/auth/require-permission"
import { permissionsApi, rolesApi } from "@/features/roles/api"
import { useDebounced } from "@/lib/use-debounced"

const keyOf = (p: { resource: string; action: string }) =>
  `${p.resource}.${p.action}`
const signature = (permissions: RolePermission[]) =>
  permissions
    .map((p) => `${keyOf(p)}:${p.scope}`)
    .sort()
    .join(",")
const RESOURCE_LABELS: Record<string, string> = { apiKeys: "API keys" }
const resourceLabel = (r: string) =>
  RESOURCE_LABELS[r] ?? r.charAt(0).toUpperCase() + r.slice(1)
const ACTION_ORDER = ["view", "create", "edit", "delete", "manage"]
const actionLabel = (a: string) => a.charAt(0).toUpperCase() + a.slice(1)

/** Roles list on the left, the selected role's permission matrix on the right. */
export function RolesPage() {
  const { roleId } = useParams({ strict: false })
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounced(search)
  // ponytail: one page of 100 roles; paginate the list if a deployment outgrows it.
  const roles = useQuery({
    queryKey: ["roles", { page: 1, limit: 100, search: debouncedSearch }],
    queryFn: () =>
      rolesApi.list({
        page: 1,
        limit: 100,
        search: debouncedSearch || undefined,
      }),
  })
  const list = roles.data?.data ?? []
  const selectedId = roleId ?? list[0]?.id

  return (
    <RequirePermission resource="roles" action="manage">
      <PageHeader
        title="Roles"
        description="Permissions are granted per resource and action. System roles cannot be changed."
        actions={<CreateRoleButton />}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <Card className="gap-0 py-0">
          <div className="border-b p-2.5">
            <Input
              placeholder="Search role…"
              aria-label="Search role"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <nav aria-label="Roles" className="grid gap-1 p-2">
            {roles.isPending &&
              Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            {roles.error && (
              <p role="alert" className="p-2 text-sm text-destructive">
                {roles.error.message}
              </p>
            )}
            {roles.data && list.length === 0 && (
              <p className="p-2 text-sm text-muted-foreground">
                No roles found.
              </p>
            )}
            {list.map((role) => (
              <Link
                key={role.id}
                to="/admin/administration/roles/$roleId"
                params={{ roleId: role.id }}
                aria-current={role.id === selectedId ? "page" : undefined}
                className="group flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 outline-none hover:bg-subtle focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:border-primary/20 aria-[current=page]:bg-primary-soft"
              >
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <span className="truncate text-sm font-semibold group-aria-[current=page]:text-primary-ink">
                    {role.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {role.description || "No description"}
                  </span>
                </div>
                <span
                  className="rounded-full bg-muted px-2 text-2xs leading-5 font-semibold text-muted-foreground group-aria-[current=page]:bg-background"
                  title="Users with this role"
                >
                  {role.userCount}
                </span>
              </Link>
            ))}
          </nav>
        </Card>

        {selectedId ? (
          <RolePanel key={selectedId} roleId={selectedId} />
        ) : (
          roles.data && (
            <Card className="px-5 text-sm text-muted-foreground">
              Create a role to start assigning permissions.
            </Card>
          )
        )}
      </div>
    </RequirePermission>
  )
}

function RolePanel({ roleId }: { roleId: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const role = useQuery({
    queryKey: ["roles", roleId],
    queryFn: () => rolesApi.get(roleId),
  })
  const catalog = useQuery({
    queryKey: ["permissions"],
    queryFn: permissionsApi.catalog,
  })
  const [edited, setDraft] = useState<RolePermission[] | null>(null)

  const setPermissions = useMutation({
    mutationFn: (permissions: RolePermission[]) =>
      rolesApi.setPermissions(roleId, permissions),
    onSuccess: async () => {
      toast.success("Permissions saved")
      await queryClient.invalidateQueries({ queryKey: ["roles"] })
      setDraft(null)
    },
  })
  const remove = useMutation({
    mutationFn: () => rolesApi.remove(roleId),
    onSuccess: async () => {
      toast.success("Role deleted")
      // Leave the page first so the deleted role is not refetched (404).
      await navigate({ to: "/admin/administration/roles" })
      queryClient.removeQueries({ queryKey: ["roles", roleId] })
      await queryClient.invalidateQueries({ queryKey: ["roles"] })
    },
  })

  if (role.isPending || catalog.isPending)
    return <Skeleton className="h-96 w-full rounded-xl" />
  if (role.error || catalog.error)
    return (
      <p role="alert" className="text-sm text-destructive">
        {(role.error ?? catalog.error)?.message}
      </p>
    )

  const data = role.data
  const locked = data.isSystem
  const draft = edited ?? data.permissions
  const dirty = signature(data.permissions) !== signature(draft)
  const granted = new Map(draft.map((p) => [keyOf(p), p]))

  // Columns are the actions the catalog actually uses, lightest first.
  const actions = [...catalog.data.actions]
    .sort((a, b) => ACTION_ORDER.indexOf(a) - ACTION_ORDER.indexOf(b))
    .filter((a) => catalog.data.permissions.some((p) => p.action === a))
  const rows = catalog.data.resources
    .map((resource) => ({
      resource,
      defs: new Map(
        catalog.data.permissions
          .filter((p) => p.resource === resource)
          .map((p) => [p.action, p] as const)
      ),
    }))
    .filter((r) => r.defs.size > 0)

  const toggle = (def: PermissionDef, checked: boolean) => {
    const next = draft.filter((p) => keyOf(p) !== keyOf(def))
    if (checked)
      next.push({ resource: def.resource, action: def.action, scope: "all" })
    setDraft(next)
  }
  const setScope = (def: PermissionDef, scope: Scope) =>
    setDraft(draft.map((p) => (keyOf(p) === keyOf(def) ? { ...p, scope } : p)))

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div className="grid gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-section">{data.name}</h2>
            {locked && <Badge variant="neutral">System</Badge>}
            {data.requireTwoFactor && (
              <Badge variant="soft">2FA required</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {data.userCount} {data.userCount === 1 ? "user uses" : "users use"}{" "}
            this role
            {data.description ? ` · ${data.description}` : ""}
          </p>
        </div>
        {!locked && (
          <div className="flex gap-2">
            <EditRoleButton role={data} />
            <ConfirmAction
              title={`Delete role "${data.name}"?`}
              description="This cannot be undone."
              confirmLabel="Delete"
              onConfirm={() => remove.mutate()}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive-ink"
                  disabled={data.userCount > 0 || remove.isPending}
                  title={
                    data.userCount > 0
                      ? "Move its users to another role first"
                      : undefined
                  }
                >
                  Delete role
                </Button>
              }
            />
          </div>
        )}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Resource</TableHead>
            {actions.map((a) => (
              <TableHead key={a} className="w-44 text-center">
                {actionLabel(a)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ resource, defs }) => (
            <TableRow key={resource} className="hover:bg-transparent">
              <TableCell>
                <div className="font-semibold">{resourceLabel(resource)}</div>
                <div className="font-mono text-xs text-muted-foreground">
                  {resource}.*
                </div>
              </TableCell>
              {actions.map((action) => {
                const def = defs.get(action)
                if (!def)
                  return (
                    <TableCell key={action}>
                      <div
                        className="mx-auto grid w-fit grid-cols-[1rem_5rem] gap-2 text-center text-muted-foreground"
                        aria-label="Not available"
                      >
                        —
                      </div>
                    </TableCell>
                  )
                const current = granted.get(keyOf(def))
                return (
                  <TableCell key={action}>
                    <div className="mx-auto grid w-fit grid-cols-[1rem_5rem] items-center gap-2">
                      <Checkbox
                        aria-label={`${resourceLabel(resource)}: ${action}`}
                        checked={!!current}
                        disabled={locked}
                        onCheckedChange={(c) => toggle(def, c === true)}
                      />
                      {current ? (
                        <Select
                          value={current.scope}
                          disabled={locked}
                          onValueChange={(s) => setScope(def, s as Scope)}
                        >
                          <SelectTrigger
                            size="sm"
                            className="w-20"
                            aria-label={`${resourceLabel(resource)} ${action} scope`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {catalog.data.scopes.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <span aria-hidden="true" />
                      )}
                    </div>
                  </TableCell>
                )
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-subtle px-5 py-3">
        <p className="text-xs text-muted-foreground">
          {locked
            ? "System roles always keep their permissions."
            : "Changes apply on the next request and are recorded in the audit log."}
        </p>
        {!locked && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!dirty || setPermissions.isPending}
              onClick={() => setDraft(null)}
            >
              Cancel
            </Button>
            <Button
              disabled={!dirty || setPermissions.isPending}
              onClick={() => setPermissions.mutate(draft)}
            >
              Save permissions
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}

function RoleFields({ role }: { role?: RoleResponse }) {
  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="role-name">Name</Label>
        <Input id="role-name" name="name" defaultValue={role?.name} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="role-description">Description</Label>
        <Input
          id="role-description"
          name="description"
          defaultValue={role?.description ?? ""}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          name="requireTwoFactor"
          defaultChecked={role?.requireTwoFactor}
        />
        Require 2FA
      </label>
    </>
  )
}

const readRoleForm = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  const form = new FormData(e.currentTarget)
  return {
    name: String(form.get("name")),
    description: String(form.get("description") || ""),
    requireTwoFactor: form.get("requireTwoFactor") === "on",
  }
}

function CreateRoleButton() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const create = useMutation({
    mutationFn: rolesApi.create,
    onSuccess: async (role) => {
      toast.success("Role created")
      setOpen(false)
      await queryClient.invalidateQueries({ queryKey: ["roles"] })
      await navigate({
        to: "/admin/administration/roles/$roleId",
        params: { roleId: role.id },
      })
    },
  })
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add role</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New role</DialogTitle>
        </DialogHeader>
        <form
          id="create-role"
          onSubmit={(e) => create.mutate(readRoleForm(e))}
          className="grid gap-4"
        >
          <RoleFields />
        </form>
        <DialogFooter>
          <Button type="submit" form="create-role" disabled={create.isPending}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function EditRoleButton({ role }: { role: RoleResponse }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const update = useMutation({
    mutationFn: (patch: Parameters<typeof rolesApi.update>[1]) =>
      rolesApi.update(role.id, patch),
    onSuccess: async () => {
      toast.success("Role updated")
      setOpen(false)
      await queryClient.invalidateQueries({ queryKey: ["roles"] })
    },
  })
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Edit role
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit role</DialogTitle>
        </DialogHeader>
        <form
          id="edit-role"
          onSubmit={(e) => update.mutate(readRoleForm(e))}
          className="grid gap-4"
        >
          <RoleFields role={role} />
        </form>
        <DialogFooter>
          <Button type="submit" form="edit-role" disabled={update.isPending}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
