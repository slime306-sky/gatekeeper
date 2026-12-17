import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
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
} from "@/app/query/useGatekeeper";
import { createUserColumns } from "./users-columns";
import { PermissionsSheet } from "./PermissionsSheet";
import { ResetPasswordDialog } from "./ResetPasswordDialog";

const NAV_LINKS = [
  { href: "/portal", label: "Portal" },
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

  const users = useMemo(() => data?.users || [], [data]);
  const allPermissions = useMemo(() => data?.all_permissions || [], [data]);
  const primaryAdmin = data?.primary_admin || "divyan";

  const stats = useMemo(() => {
    const pending = users.filter((u) => u.status === "pending").length;
    const approved = users.filter((u) => u.status === "approved").length;
    const admins = users.filter((u) => u.role === "admin").length;
    return [
      { title: "Total Users", value: users.length },
      { title: "Pending Approval", value: pending },
      { title: "Approved Users", value: approved },
      { title: "Administrators", value: admins },
    ];
  }, [users]);

  const columns = useMemo(
    () =>
      createUserColumns({
        primaryAdmin,
        allPermissionsCount: allPermissions.length,
        onManagePerms: (u) => setPermsTarget(u),
        onApprove: (u) => approve.mutate(u?.id),
        onDisable: (u) => setConfirmAction({ kind: "disable", user: u }),
        onToggleRole: (u) => setConfirmAction({ kind: "role", user: u }),
        onResetPassword: (u) => setPasswordTarget(u),
        onDelete: (u) => setConfirmAction({ kind: "delete", user: u }),
      }),
    [primaryAdmin, allPermissions.length, approve],
  );

  const confirmBusy = disable.isPending || setRole.isPending || removeUser.isPending;

  const confirmCopy = (() => {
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
