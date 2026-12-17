import { format } from "date-fns";
import { KeyRound, Shield } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableColumnHeader } from "@/components/data-table";
import { StatusBadge } from "@/components/StatusBadge";
import { actionsColumn, facetFilter } from "@/components/table-columns";

const STATUS_TONE = {
  approved: "success",
  pending: "warning",
  disabled: "danger",
};

export function createUserColumns({
  primaryAdmin,
  allPermissionsCount,
  onManagePerms,
  onApprove,
  onDisable,
  onToggleRole,
  onResetPassword,
  onDelete,
}) {
  return [
    {
      id: "username",
      accessorKey: "username",
      header: ({ column }) => <DataTableColumnHeader column={column} title="User" />,
      cell: ({ row }) => {
        const u = row.original;
        const isPrimary = u.username === primaryAdmin;
        return (
          <div className="flex items-center gap-2.5">
            <Avatar className="size-7">
              <AvatarFallback className="text-xs font-semibold uppercase">
                {(u.username || "?").slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2">
              <span className="font-medium">{u.username}</span>
              {isPrimary && (
                <Badge variant="outline" className="text-[10px]">
                  Primary
                </Badge>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: "role",
      accessorKey: "role",
      filterFn: facetFilter,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
      cell: ({ row }) => {
        const isAdmin = row.original.role === "admin";
        return (
          <Badge variant={isAdmin ? "default" : "secondary"} className="gap-1 capitalize">
            {isAdmin && <Shield className="size-3" />}
            {row.original.role}
          </Badge>
        );
      },
    },
    {
      id: "status",
      accessorKey: "status",
      filterFn: facetFilter,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <StatusBadge
            label={status.charAt(0).toUpperCase() + status.slice(1)}
            tone={STATUS_TONE[status] || "neutral"}
          />
        );
      },
    },
    {
      id: "permissions",
      accessorFn: (u) => (u.permissions || []).join(" "),
      enableSorting: false,
      header: "Permissions",
      cell: ({ row }) => {
        const u = row.original;
        const isAdmin = u.role === "admin";
        const perms = u.permissions || [];
        return (
          <div className="flex items-center gap-2">
            {isAdmin ? (
              <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
                All ({allPermissionsCount})
              </Badge>
            ) : (
              <>
                <div className="flex max-w-xs flex-wrap gap-1">
                  {perms.slice(0, 3).map((p) => (
                    <Badge key={p} variant="secondary" className="font-mono text-[11px]">
                      {p}
                    </Badge>
                  ))}
                  {perms.length > 3 && (
                    <Badge variant="outline" className="font-mono text-[11px] tabular-nums">
                      +{perms.length - 3}
                    </Badge>
                  )}
                  {perms.length === 0 && (
                    <span className="text-xs text-muted-foreground">None</span>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    onManagePerms(u);
                  }}
                >
                  <KeyRound className="size-3" />
                  Edit
                </Button>
              </>
            )}
          </div>
        );
      },
    },
    {
      id: "created_at",
      accessorKey: "created_at",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
      cell: ({ row }) => {
        const ts = row.original.created_at;
        return (
          <span className="text-xs text-muted-foreground tabular-nums">
            {ts ? format(new Date(ts * 1000), "dd MMM yyyy") : "—"}
          </span>
        );
      },
    },
    actionsColumn("user", (u) => {
      const isPrimary = u.username === primaryAdmin;
      const isAdmin = u.role === "admin";
      return [
        {
          label: "Approve account",
          hidden: u.status === "approved",
          onSelect: () => onApprove(u),
        },
        {
          label: "Manage permissions",
          onSelect: () => onManagePerms(u),
        },
        {
          label: isAdmin ? "Demote to user" : "Promote to admin",
          hidden: isPrimary,
          onSelect: () => onToggleRole(u),
        },
        {
          label: "Reset password",
          onSelect: () => onResetPassword(u),
        },
        {
          label: "Disable account",
          hidden: isPrimary || u.status === "disabled",
          destructive: true,
          onSelect: () => onDisable(u),
        },
        {
          label: "Delete user",
          hidden: isPrimary,
          destructive: true,
          onSelect: () => onDelete(u),
        },
      ];
    }),
  ];
}
