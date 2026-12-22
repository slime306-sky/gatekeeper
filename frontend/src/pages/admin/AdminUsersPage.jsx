import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { approveUser } from "@/app/apis";
import { CheckCheck, RefreshCw, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { ResourceTable } from "@/components/ResourceTable";
import { SectionCards } from "@/components/section-cards";
import { TopNavLayout } from "@/layouts/TopNavLayout";
import {
  useApproveUser,
  useDeleteUser,
  useDisableUser,
  useMe,
  useResetUserPassword,
  useSetUserPermissions,
  useSetUserRole,
  useUsers,
  gatekeeperKeys,
} from "@/app/query/useGatekeeper";
import { createUserColumns } from "./users-columns";
import { PermissionsSheet } from "./PermissionsSheet";
import { ResetPasswordDialog } from "./ResetPasswordDialog";

const NAV_LINKS = [
  { href: "/portal", label: "Portal" },
  { href: "/admin", label: "Users" },
  { href: "/admin/logs/", label: "Logs" },
  { href: "/admin/db/", label: "Database" },
  { href: "/tools/bhasma/", label: "Bhasma" },
  { href: "/share/bitchiamcow/", label: "BitchIamCow" },
];

const TABLE_FILTERS = [
  {
    columnId: "status",
    title: "Status",
    options: [
      { value: "pending", label: "Pending" },
      { value: "approved", label: "Approved" },
      { value: "disabled", label: "Disabled" },
    ],
  },
  {
    columnId: "role",
    title: "Role",
    options: [
      { value: "admin", label: "Admin" },
      { value: "user", label: "User" },
    ],
  },
];

export function AdminUsersPage() {
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { data, isLoading, isFetching, isError, error, refetch } = useUsers();
  const approve = useApproveUser();
  const disable = useDisableUser();
  const setRole = useSetUserRole();
  const setPerms = useSetUserPermissions();
  const resetPassword = useResetUserPassword();
  const removeUser = useDeleteUser();

  const [permsTarget, setPermsTarget] = useState(null);
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [bulkApproving, setBulkApproving] = useState(false);

  const users = useMemo(() => data?.users || [], [data]);
  const allPermissions = useMemo(() => data?.all_permissions || [], [data]);
  const primaryAdmin = data?.primary_admin || "divyan";

  const pendingUsers = useMemo(() => users.filter((u) => u.status === "pending"), [users]);

  const stats = useMemo(() => {
    const pending = pendingUsers.length;
    const approved = users.filter((u) => u.status === "approved").length;
    const admins = users.filter((u) => u.role === "admin").length;
    return [
      { title: "Total Users", value: users.length },
      {
        title: "Pending Approval",
        value: pending,
        highlight: pending > 0,
        action:
          pending > 0 ? (
            <Badge variant="outline" className="border-warning/40 bg-warning/10 text-warning">
              Needs review
            </Badge>
          ) : null,
      },
      { title: "Approved Users", value: approved },
      { title: "Administrators", value: admins },
    ];
  }, [users, pendingUsers]);

  const columns = useMemo(
    () =>
      createUserColumns({
        primaryAdmin,
        currentUser: me?.username,
        approvingId: approve.isPending ? approve.variables : null,
        allPermissionsCount: allPermissions.length,
        onManagePerms: (u) => setPermsTarget(u),
        onApprove: (u) => approve.mutate(u?.id),
        onDisable: (u) => setConfirmAction({ kind: "disable", user: u }),
        onToggleRole: (u) => setConfirmAction({ kind: "role", user: u }),
        onResetPassword: (u) => setPasswordTarget(u),
        onDelete: (u) => setConfirmAction({ kind: "delete", user: u }),
      }),
    [primaryAdmin, me?.username, allPermissions.length, approve],
  );

  const confirmBusy = disable.isPending || setRole.isPending || removeUser.isPending || bulkApproving;

  const confirmCopy = (() => {
    if (confirmAction?.kind === "approve-all") {
      const n = pendingUsers.length;
      return {
        title: `Approve ${n} pending account${n === 1 ? "" : "s"}?`,
        description: `${pendingUsers.map((p) => p.username).join(", ")} will be able to sign in with their default permissions.`,
        confirmLabel: "Approve all",
        destructive: false,
        run: async () => {
          setBulkApproving(true);
          try {
            const results = await Promise.allSettled(pendingUsers.map((p) => approveUser(p.id)));
            const ok = results.filter((r) => r.status === "fulfilled").length;
            const failed = results.length - ok;
            if (ok) toast.success(`Approved ${ok} account${ok === 1 ? "" : "s"}`);
            if (failed) toast.error(`${failed} approval${failed === 1 ? "" : "s"} failed`);
          } finally {
            setBulkApproving(false);
            qc.invalidateQueries({ queryKey: gatekeeperKeys.users });
          }
        },
      };
    }
    const u = confirmAction?.user;
    if (!u) return null;
    if (confirmAction.kind === "disable") {
      return {
        title: `Disable ${u.username}?`,
        description: "This user will be blocked from signing in and accessing all protected services until re-approved.",
        confirmLabel: "Disable account",
        destructive: true,
        run: () => disable.mutateAsync(u?.id),
      };
    }
    if (confirmAction.kind === "role") {
      const nextRole = u.role === "admin" ? "user" : "admin";
      return {
        title: nextRole === "admin" ? `Promote ${u.username} to admin?` : `Demote ${u.username} to user?`,
        description:
          nextRole === "admin"
            ? "Admins receive full access to every service and can manage other users."
            : "This account will revert to its assigned granular permissions.",
        confirmLabel: nextRole === "admin" ? "Promote" : "Demote",
        destructive: nextRole !== "admin",
        run: () => setRole.mutateAsync({ userId: u?.id, role: nextRole }),
      };
    }
    return {
      title: `Delete ${u.username}?`,
      description: "This permanently removes the user account from Gatekeeper. This action cannot be undone.",
      confirmLabel: "Delete user",
      destructive: true,
      run: () => removeUser.mutateAsync(u?.id),
    };
  })();

  return (
    <TopNavLayout
      title="Gatekeeper"
      subtitle="Admin"
      navLinks={NAV_LINKS}
      username={me?.username}
      role={me?.role}
    >
      <PageHeader
        title="Users & Permissions"
        description="Approve pending sign-up requests, manage roles, and configure service access."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? <Spinner /> : <RefreshCw className="size-4" />}
            Refresh
          </Button>
        }
      />

      <SectionCards items={stats} />

      {pendingUsers.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 text-sm duration-300 animate-in fade-in slide-in-from-top-1">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-warning/15 text-warning">
            <UserPlus className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {pendingUsers.length} sign-up request{pendingUsers.length === 1 ? "" : "s"} waiting
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {pendingUsers.map((u) => u.username).join(", ")}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setConfirmAction({ kind: "approve-all" })}
            disabled={bulkApproving || approve.isPending}
          >
            {bulkApproving ? <Spinner /> : <CheckCheck className="size-4" />}
            Approve all
          </Button>
        </div>
      )}

      <ResourceTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={refetch}
        onRowClick={(u) => setPermsTarget(u)}
        searchPlaceholder="Filter users..."
        filters={TABLE_FILTERS}
        emptyText="No users found."
      />

      {permsTarget && (
        <PermissionsSheet
          user={permsTarget}
          allPermissions={allPermissions}
          pending={setPerms.isPending}
          onSave={(userId, permissions) => setPerms.mutateAsync({ userId, permissions })}
          onClose={() => setPermsTarget(null)}
        />
      )}

      {passwordTarget && (
        <ResetPasswordDialog
          user={passwordTarget}
          onSubmit={(userId, password) => resetPassword.mutateAsync({ userId, password })}
          onClose={() => setPasswordTarget(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={confirmCopy?.title}
        description={confirmCopy?.description}
        confirmLabel={confirmCopy?.confirmLabel}
        destructive={confirmCopy?.destructive}
        loading={confirmBusy}
        onConfirm={async () => {
          await confirmCopy?.run?.();
        }}
      />
    </TopNavLayout>
  );
}

export default AdminUsersPage;
